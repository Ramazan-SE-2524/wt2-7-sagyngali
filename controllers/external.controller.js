const tvmazeClient = require("../services/tvmaze.client");

async function show(req, res) {
  res.json(await tvmazeClient.findShow(req.validated.q));
}

module.exports = { show };
