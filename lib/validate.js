function checkNumber(rawValue, label, min, max, step) {
  if (
    rawValue === undefined ||
    rawValue === null ||
    String(rawValue).trim() === ""
  ) {
    return { error: label + " is required" };
  }

  const number = Number(rawValue);

  if (Number.isNaN(number)) {
    return { error: label + " must be a number" };
  }

  if (number < min || number > max) {
    return { error: label + " must be between " + min + " and " + max };
  }

  if (number % step !== 0) {
    if (step === 1) {
      return { error: label + " must be a whole number" };
    }
    return { error: label + " must be a multiple of " + step };
  }

  return { value: number };
}

function checkDate(rawValue, label) {
  if (
    rawValue === undefined ||
    rawValue === null ||
    String(rawValue).trim() === ""
  ) {
    return { error: label + " is required" };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(rawValue)) {
    return { error: label + " must be in format YYYY-MM-DD" };
  }

  const date = new Date(rawValue + "T00:00:00Z");
  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== rawValue
  ) {
    return { error: label + " is not a real date" };
  }

  return { value: rawValue };
}

function validateInput(raw) {
  const errors = {};
  const values = {};

  const episodes = checkNumber(raw.episodes, "Episodes", 1, 5000, 1);
  if (episodes.error) {
    errors.episodes = episodes.error;
  } else {
    values.episodes = episodes.value;
  }

  const episodeLength = checkNumber(
    raw.episodeLength,
    "Episode length",
    1,
    600,
    1,
  );
  if (episodeLength.error) {
    errors.episodeLength = episodeLength.error;
  } else {
    values.episodeLength = episodeLength.value;
  }

  const hoursPerDay = checkNumber(
    raw.hoursPerDay,
    "Hours per day",
    0.5,
    24,
    0.5,
  );
  if (hoursPerDay.error) {
    errors.hoursPerDay = hoursPerDay.error;
  } else {
    values.hoursPerDay = hoursPerDay.value;
  }

  const startDate = checkDate(raw.startDate, "Start date");
  if (startDate.error) {
    errors.startDate = startDate.error;
  } else {
    values.startDate = startDate.value;
  }

  const ok = Object.keys(errors).length === 0;

  return { ok: ok, values: values, errors: errors };
}

module.exports = { validateInput };
