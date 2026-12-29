const reportsService = require("../services/reports.service");

async function genres(req, res) {
  res.json(await reportsService.getGenreReport(req.validated));
}

module.exports = { genres };
