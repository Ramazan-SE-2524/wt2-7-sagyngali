const showsService = require("../services/shows.service");
const { showSchema, listSchema } = require("../models/show.schema");

const MESSAGES = {
  created: "Show created",
  updated: "Show updated",
  deleted: "Show deleted",
};

async function list(req, res) {
  const shows = await showsService.getShows(req.validated);
  res.render("shows/list", {
    title: "My shows",
    shows: shows,
    filters: req.validated,
    schema: listSchema,
    message: MESSAGES[req.query.msg],
  });
}

function show(req, res) {
  res.render("shows/show", {
    title: req.item.title,
    show: req.item,
    message: MESSAGES[req.query.msg],
  });
}

function prepareCreateForm(req, res, next) {
  res.locals.formView = "shows/form";
  res.locals.title = "Add show";
  res.locals.action = "/shows";
  res.locals.schema = showSchema;
  next();
}

function prepareEditForm(req, res, next) {
  res.locals.formView = "shows/form";
  res.locals.title = "Edit show";
  res.locals.action = "/shows/" + req.item.id;
  res.locals.schema = showSchema;
  next();
}

function newForm(req, res) {
  res.render("shows/form", { values: {}, errors: {} });
}

function editForm(req, res) {
  const values = { ...req.item, genres: req.item.genres.join(", ") };
  res.render("shows/form", { values: values, errors: {} });
}

async function create(req, res) {
  const newShow = await showsService.createShow(req.validated);
  res.redirect(303, "/shows/" + newShow.id + "?msg=created");
}

async function update(req, res) {
  await showsService.updateShow(req.item, req.validated);
  res.redirect(303, "/shows/" + req.item.id + "?msg=updated");
}

async function remove(req, res) {
  await showsService.deleteShow(req.item.id);
  res.redirect(303, "/shows?msg=deleted");
}

async function listJson(req, res) {
  res.json(await showsService.getShowsPage(req.validated));
}

async function showJson(req, res) {
  if (req.validated.include === "external") {
    return res.json(await showsService.addExternal(req.item));
  }
  res.json(req.item);
}

async function createJson(req, res) {
  const newShow = await showsService.createShow(req.validated);
  res.status(201).location("/api/shows/" + newShow.id).json(newShow);
}

async function updateJson(req, res) {
  res.json(await showsService.updateShow(req.item, req.validated));
}

async function removeJson(req, res) {
  await showsService.deleteShow(req.item.id);
  res.status(204).end();
}

module.exports = {
  list,
  show,
  prepareCreateForm,
  prepareEditForm,
  newForm,
  editForm,
  create,
  update,
  remove,
  listJson,
  showJson,
  createJson,
  updateJson,
  removeJson,
};
