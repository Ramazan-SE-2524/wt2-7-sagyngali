const express = require("express");
const showsController = require("../controllers/shows.controller");
const calculatorController = require("../controllers/calculator.controller");
const validate = require("../middlewares/validate");
const loadItem = require("../middlewares/load-item");
const { listSchema } = require("../models/show.schema");

const router = express.Router();

router.get("/shows", validate(listSchema, "query"), showsController.listJson);
router.get("/shows/:id", loadItem, showsController.showJson);
router.get("/calculate", calculatorController.json);

module.exports = router;
