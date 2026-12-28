const translateDbError = require("../lib/db-error");

const STATUS_CODES = {
  ValidationError: 400,
  NotFound: 404,
  Conflict: 409,
  BadGateway: 502,
  GatewayTimeout: 504,
};

function errorHandler(originalError, req, res, next) {
  const isDelete =
    req.method === "DELETE" || req.originalUrl.endsWith("/delete");
  const err = translateDbError(originalError, isDelete);

  const status = STATUS_CODES[err.name] || err.status || 500;
  let name = err.name;
  let message = err.message;

  if (err !== originalError) {
    console.error("Database error:", originalError.code, originalError.message);
  }

  if (status === 500) {
    console.error(err.stack);
    name = "ServerError";
    message = "Something went wrong";
  }

  res.status(status);

  if (req.originalUrl.startsWith("/api/")) {
    return res.json({ error: name, message: message, details: err.fields });
  }

  if (err.fields && res.locals.formView) {
    return res.render(res.locals.formView, {
      errors: err.fields,
      values: req.method === "POST" ? req.body : req.query,
    });
  }

  res.render("error", {
    title: "Error " + status,
    status: status,
    message: message,
    errors: err.fields || {},
  });
}

module.exports = errorHandler;
