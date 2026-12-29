const createError = require("./create-error");

function translateDbError(err, isDelete) {
  if (err.code === "23505") {
    return createError("Conflict", "This record already exists");
  }
  if (err.code === "23001" || (err.code === "23503" && isDelete)) {
    return createError(
      "Conflict",
      "This record cannot be deleted because other records use it",
    );
  }
  if (err.code === "23503") {
    return createError("ValidationError", "The related record does not exist");
  }
  if (err.code === "23514") {
    return createError("ValidationError", "The data breaks a database rule");
  }
  if (err.code === "22P02") {
    return createError("ValidationError", "Invalid id");
  }
  return err;
}

module.exports = translateDbError;
