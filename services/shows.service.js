const showsRepository = require("../models/shows.repository");
const tvmazeClient = require("./tvmaze.client");
const createError = require("../lib/create-error");

function getShows(filters) {
  return showsRepository.findAll(filters);
}

async function getShowsPage(filters) {
  const page = filters.page || 1;
  const limit = filters.limit || 10;

  const data = await showsRepository.findAll({ ...filters, page, limit });
  const total = await showsRepository.count(filters);

  return { data: data, meta: { page: page, limit: limit, total: total } };
}

function getShowById(id) {
  return showsRepository.findById(id);
}

async function addExternal(show) {
  if (show.type !== "series") {
    return { ...show, external: null };
  }

  try {
    const external = await tvmazeClient.findShow(show.title);
    return { ...show, external: external };
  } catch (error) {
    console.error("TVMaze is not available:", error.message);
    return { ...show, external: null };
  }
}

async function checkDuplicate(data, ownId) {
  const duplicate = await showsRepository.findByTitleAndYear(
    data.title,
    data.year,
  );

  if (duplicate && duplicate.id !== ownId) {
    throw createError("Conflict", "This show already exists", {
      title: "A show with this title and year already exists",
    });
  }
}

async function createShow(data) {
  await checkDuplicate(data);
  return showsRepository.create(data);
}

async function updateShow(oldShow, data) {
  await checkDuplicate(data, oldShow.id);
  return showsRepository.update({ ...oldShow, ...data });
}

function deleteShow(id) {
  return showsRepository.remove(id);
}

module.exports = {
  getShows,
  getShowsPage,
  getShowById,
  addExternal,
  createShow,
  updateShow,
  deleteShow,
};
