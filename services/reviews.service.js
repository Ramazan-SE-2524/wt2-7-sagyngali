const reviewsRepository = require("../models/reviews.repository");

function getReviews(showId) {
  return reviewsRepository.findByShowId(showId);
}

function createReview(showId, data) {
  return reviewsRepository.create(showId, data);
}

module.exports = { getReviews, createReview };
