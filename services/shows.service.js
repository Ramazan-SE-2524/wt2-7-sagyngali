const crypto = require("node:crypto");
const showsRepository = require("../models/shows.repository");
const createError = require("../lib/create-error");

function matchesSearch(show, q) {
  const text = (show.title + " " + show.genres.join(" ")).toLowerCase();
  return text.includes(q.toLowerCase());
}

function compareShows(a, b, field) {
  if (field === "title") {
    return a.title.localeCompare(b.title);
  }
  return (a[field] || 0) - (b[field] || 0);
}

async function getShows(filters) {
  let shows = await showsRepository.findAll();

  if (filters.q) {
    shows = shows.filter((show) => matchesSearch(show, filters.q));
  }
  if (filters.type) {
    shows = shows.filter((show) => show.type === filters.type);
  }
  if (filters.status) {
    shows = shows.filter((show) => show.status === filters.status);
  }
  if (filters.sort) {
    shows.sort((a, b) => compareShows(a, b, filters.sort));
    if (filters.order === "desc") {
      shows.reverse();
    }
  }

  return shows;
}

function getShowById(id) {
  return showsRepository.findById(id);
}

async function checkDuplicate(data, ownId) {
  const shows = await showsRepository.findAll();
  const duplicate = shows.find(
    (show) =>
      show.id !== ownId &&
      show.title.toLowerCase() === data.title.toLowerCase() &&
      show.year === data.year,
  );

  if (duplicate) {
    throw createError("Conflict", "This show already exists", {
      title: "A show with this title and year already exists",
    });
  }
}

async function createShow(data) {
  await checkDuplicate(data);

  const now = new Date().toISOString();
  const show = {
    id: crypto.randomUUID(),
    ...data,
    createdAt: now,
    updatedAt: now,
  };

  await showsRepository.create(show);
  return show;
}

async function updateShow(oldShow, data) {
  await checkDuplicate(data, oldShow.id);

  const show = {
    ...oldShow,
    ...data,
    updatedAt: new Date().toISOString(),
  };

  await showsRepository.update(show);
  return show;
}

function deleteShow(id) {
  return showsRepository.remove(id);
}

module.exports = {
  getShows,
  getShowById,
  createShow,
  updateShow,
  deleteShow,
};
