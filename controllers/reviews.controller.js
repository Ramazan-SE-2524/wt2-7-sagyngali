const reviewsService = require("../services/reviews.service");

async function list(req, res) {
  res.json(await reviewsService.getReviews(req.item.id));
}

async function create(req, res) {
  const review = await reviewsService.createReview(req.item.id, req.validated);
  res.status(201).json(review);
}

module.exports = { list, create };
