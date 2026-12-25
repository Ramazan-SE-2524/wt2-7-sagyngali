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
  const shows = await showsService.getShows(req.validated);
  res.json(shows);
}

function showJson(req, res) {
  res.json(req.item);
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
};
