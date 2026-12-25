const createError = require("../lib/create-error");

function checkLimits(size, rules, unit) {
  if (rules.min !== undefined && size < rules.min) {
    return `must be at least ${rules.min}${unit}`;
  }
  if (rules.max !== undefined && size > rules.max) {
    return `must be at most ${rules.max}${unit}`;
  }
  return null;
}

function checkField(text, rules) {
  if (rules.type === "string") {
    return { value: text, error: checkLimits(text.length, rules, " characters") };
  }

  if (rules.type === "number" || rules.type === "integer") {
    const number = Number(text);
    if (!Number.isFinite(number)) {
      return { error: "must be a number" };
    }
    if (rules.type === "integer" && !Number.isInteger(number)) {
      return { error: "must be a whole number" };
    }
    return { value: number, error: checkLimits(number, rules, "") };
  }

  if (rules.type === "date") {
    const date = new Date(text + "T00:00:00Z");
    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== text
    ) {
      return { error: "must be a real date in format YYYY-MM-DD" };
    }
    return { value: text };
  }

  if (rules.type === "enum") {
    if (!rules.values.includes(text)) {
      return { error: "must be one of: " + rules.values.join(", ") };
    }
    return { value: text };
  }

  if (rules.type === "list") {
    const items = text
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item !== "");
    return { value: items, error: checkLimits(items.length, rules, " item(s)") };
  }

  throw new Error("Unknown type in schema: " + rules.type);
}

function validate(schema, source = "body") {
  return (req, res, next) => {
    const data = req[source] || {};
    const values = {};
    const errors = {};

    for (const name of Object.keys(schema)) {
      const rules = schema[name];
      const text = String(data[name] ?? "").trim();

      if (text === "") {
        values[name] = null;
        if (rules.required) {
          errors[name] = rules.label + " is required";
        }
        continue;
      }

      const result = checkField(text, rules);
      if (result.error) {
        errors[name] = rules.label + " " + result.error;
      } else {
        values[name] = result.value;
      }
    }

    if (Object.keys(errors).length > 0) {
      return next(createError("ValidationError", "Invalid data", errors));
    }

    req.validated = values;
    next();
  };
}

module.exports = validate;
