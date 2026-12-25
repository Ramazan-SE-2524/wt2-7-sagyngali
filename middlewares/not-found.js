const createError = require("../lib/create-error");

function notFound(req, res, next) {
  next(createError("NotFound", "Page not found"));
}

module.exports = notFound;
