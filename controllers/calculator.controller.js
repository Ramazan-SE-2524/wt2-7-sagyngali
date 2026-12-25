const { calculateBingeTime } = require("../lib/calculator");
const { validateInput } = require("../lib/validate");
const createError = require("../lib/create-error");

function calculate(query) {
  const check = validateInput(query);

  if (!check.ok) {
    throw createError("ValidationError", "Invalid data", check.errors);
  }

  return { input: check.values, result: calculateBingeTime(check.values) };
}

function page(req, res) {
  res.locals.formView = "calculator";
  res.locals.title = "Binge Time Calculator";
  res.locals.result = null;

  if (Object.keys(req.query).length === 0) {
    return res.render("calculator", { values: {}, errors: {} });
  }

  const { result } = calculate(req.query);
  res.render("calculator", { values: req.query, errors: {}, result: result });
}

function json(req, res) {
  res.json(calculate(req.query));
}

module.exports = { page, json };
