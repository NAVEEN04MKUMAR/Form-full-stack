const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/config.js');

// Verifies an "Authorization: Bearer <token>" header and attaches the
// decoded payload ({ id }) to req.user.
const authenticateToken = (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    req.user = jwt.verify(token, jwtSecret);
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = { authenticateToken };
