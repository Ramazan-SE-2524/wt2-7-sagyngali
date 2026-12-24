const showsService = require("../services/shows.service");
const createError = require("../lib/create-error");

async function loadItem(req, res, next) {
  const show = await showsService.getShowById(req.params.id);

  if (!show) {
    return next(createError("NotFound", "Show not found"));
  }

  req.item = show;
  next();
}

module.exports = loadItem;
