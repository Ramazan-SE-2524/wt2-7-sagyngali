const TYPES = ["movie", "series"];
const STATUSES = ["plan", "watching", "done", "dropped"];

const showSchema = {
  title: { label: "Title", type: "string", required: true, min: 2, max: 200 },
  type: { label: "Type", type: "enum", required: true, values: TYPES },
  year: { label: "Year", type: "integer", required: true, min: 1888, max: 2100 },
  genres: { label: "Genres", type: "list", required: true, min: 1 },
  status: { label: "Status", type: "enum", required: true, values: STATUSES },
  rating: { label: "Rating", type: "integer", min: 1, max: 10 },
};

const listSchema = {
  q: { label: "Search", type: "string", max: 100 },
  type: { label: "Type", type: "enum", values: TYPES },
  status: { label: "Status", type: "enum", values: STATUSES },
  sort: { label: "Sort", type: "enum", values: ["title", "year", "rating"] },
  order: { label: "Order", type: "enum", values: ["asc", "desc"] },
};

const apiListSchema = {
  ...listSchema,
  page: { label: "Page", type: "integer", min: 1, max: 100000 },
  limit: { label: "Limit", type: "integer", min: 1, max: 50 },
};

const includeSchema = {
  include: { label: "Include", type: "enum", values: ["external"] },
};

module.exports = { showSchema, listSchema, apiListSchema, includeSchema };
