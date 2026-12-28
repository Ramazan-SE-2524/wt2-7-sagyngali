const reviewSchema = {
  author: { label: "Author", type: "string", required: true, min: 2, max: 100 },
  score: { label: "Score", type: "integer", required: true, min: 1, max: 10 },
  text: { label: "Text", type: "string", required: true, min: 1, max: 1000 },
};

module.exports = { reviewSchema };
