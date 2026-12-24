function createError(name, message, fields) {
  const error = new Error(message);
  error.name = name;
  error.fields = fields;
  return error;
}

module.exports = createError;
