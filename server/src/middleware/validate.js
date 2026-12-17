module.exports = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return next({
      status: 400,
      message: 'Invalid request body',
      details: result.error.issues.map(({ path, message }) => ({
        path: path.join('.'),
        message,
      })),
    });
  }
  req.body = result.data;
  return next();
};
