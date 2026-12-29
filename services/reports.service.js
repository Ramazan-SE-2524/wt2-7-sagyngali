const reportsRepository = require("../models/reports.repository");
const createError = require("../lib/create-error");

function getGenreReport(filters) {
  if (filters.from && filters.to && filters.from > filters.to) {
    throw createError("ValidationError", "Invalid data", {
      from: "From must be before To",
    });
  }
  return reportsRepository.getGenreReport(filters.from, filters.to);
}

module.exports = { getGenreReport };
