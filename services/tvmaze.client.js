const createError = require("../lib/create-error");

const TIMEOUT = 5000;
const CACHE_TIME = 10 * 60 * 1000;

const cache = new Map();

async function request(q) {
  const url =
    process.env.TVMAZE_URL +
    "/singlesearch/shows?embed=episodes&q=" +
    encodeURIComponent(q);

  console.log("TVMaze request: " + q);

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) });

    if (response.status === 404) {
      throw createError("NotFound", "TVMaze did not find this show");
    }
    if (!response.ok) {
      throw createError("BadGateway", "TVMaze returned an error");
    }
    return await response.json();
  } catch (error) {
    if (error.name === "TimeoutError") {
      throw createError("GatewayTimeout", "TVMaze did not answer in time");
    }
    if (error.name === "NotFound") {
      throw error;
    }
    throw createError("BadGateway", "TVMaze is not available");
  }
}

function toExternalShow(body) {
  const episodeCount = body._embedded ? body._embedded.episodes.length : 0;
  const runtime = body.averageRuntime || 0;

  return {
    title: body.name,
    year: body.premiered ? Number(body.premiered.slice(0, 4)) : null,
    genres: body.genres,
    language: body.language,
    status: body.status,
    rating: body.rating ? body.rating.average : null,
    poster: body.image ? body.image.medium : null,
    url: body.url,
    episodeCount: episodeCount,
    totalHours: Math.round((episodeCount * runtime) / 60),
  };
}

async function findShow(q) {
  const key = q.toLowerCase();
  const cached = cache.get(key);

  if (cached && Date.now() - cached.time < CACHE_TIME) {
    return cached.data;
  }

  const data = toExternalShow(await request(q));
  cache.set(key, { data: data, time: Date.now() });
  return data;
}

module.exports = { findShow };
