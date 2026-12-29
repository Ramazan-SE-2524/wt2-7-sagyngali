const express = require("express");
const showsController = require("../controllers/shows.controller");
const reviewsController = require("../controllers/reviews.controller");
const reportsController = require("../controllers/reports.controller");
const externalController = require("../controllers/external.controller");
const calculatorController = require("../controllers/calculator.controller");
const validate = require("../middlewares/validate");
const loadItem = require("../middlewares/load-item");
const {
  showSchema,
  apiListSchema,
  includeSchema,
} = require("../models/show.schema");
const { reviewSchema } = require("../models/review.schema");
const { reportSchema } = require("../models/report.schema");
const { externalSchema } = require("../models/external.schema");

const router = express.Router();

router.get("/shows", validate(apiListSchema, "query"), showsController.listJson);
router.post("/shows", validate(showSchema), showsController.createJson);

router.get(
  "/shows/:id",
  validate(includeSchema, "query"),
  loadItem,
  showsController.showJson,
);
router.put(
  "/shows/:id",
  loadItem,
  validate(showSchema),
  showsController.updateJson,
);
router.delete("/shows/:id", loadItem, showsController.removeJson);

router.get("/shows/:id/reviews", loadItem, reviewsController.list);
router.post(
  "/shows/:id/reviews",
  loadItem,
  validate(reviewSchema),
  reviewsController.create,
);

router.get(
  "/reports/genres",
  validate(reportSchema, "query"),
  reportsController.genres,
);
router.get(
  "/external/shows",
  validate(externalSchema, "query"),
  externalController.show,
);
router.get("/calculate", calculatorController.json);

module.exports = router;
