const express = require("express");
const showsController = require("../controllers/shows.controller");
const validate = require("../middlewares/validate");
const loadItem = require("../middlewares/load-item");
const { showSchema, listSchema } = require("../models/show.schema");

const router = express.Router();

router.get("/", validate(listSchema, "query"), showsController.list);

router.get("/new", showsController.prepareCreateForm, showsController.newForm);

router.post(
  "/",
  showsController.prepareCreateForm,
  validate(showSchema),
  showsController.create,
);

router.get("/:id", loadItem, showsController.show);

router.get(
  "/:id/edit",
  loadItem,
  showsController.prepareEditForm,
  showsController.editForm,
);

router.post(
  "/:id",
  loadItem,
  showsController.prepareEditForm,
  validate(showSchema),
  showsController.update,
);

router.post("/:id/delete", loadItem, showsController.remove);

module.exports = router;
