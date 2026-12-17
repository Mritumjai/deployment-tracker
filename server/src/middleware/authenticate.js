const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const authorization = req.get('authorization');
  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next({ status: 401, message: 'Authentication required' });
  }

  const token = authorization.slice(7);
  if (!token) {
    return next({ status: 401, message: 'Authentication required' });
  }

  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is required');
    }
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload.sub) {
      return next({ status: 401, message: 'Invalid token' });
    }
    req.userId = payload.sub;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(error);
    }
    return next(error);
  }
};
