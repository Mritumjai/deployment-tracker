const mongoose = require('mongoose');

const notFoundHandler = (req, res) => {
  res.status(404).json({ message: 'Not found' });
};

const errorHandler = (err, req, res, next) => {
  let status = Number.isInteger(err.status) ? err.status : 500;
  let message = status >= 500 ? 'Internal Server Error' : err.message;
  let details = err.details;

  if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({ path: e.path, message: e.message }));
  } else if (err && err.code === 11000) {
    status = 409;
    message = 'Duplicate entry';
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400;
    message = 'Invalid value';
  } else if (err && err.name === 'JsonWebTokenError') {
    status = 401;
    message = 'Invalid token';
  } else if (err && err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Token expired';
  } else if (err && err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON body';
  }

  if (status >= 500) {
    console.error(err);
    return res.status(status).json({ message: 'Internal Server Error' });
  }

  return res.status(status).json(details ? { message, details } : { message });
};

module.exports = { notFoundHandler, errorHandler };
