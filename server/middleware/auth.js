/**
 * @module middleware/auth
 * @description Express middleware that verifies JWT session cookies and ensures the user account is active.
 */
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

module.exports = async function (req, res, next) {
  // Get token from cookie
  const token = req.cookies.token;

  // Check if not token
  if (!token) {
    logger.debug('No token found in cookies');
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  // Verify token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.user.id).select('isActive role');
    if (!user || user.isActive === false) {
      return res.status(401).json({ msg: 'Account is inactive or no longer exists' });
    }
    req.user = decoded.user;
    next();
  } catch (err) {
    logger.warn('Token verification failed:', err.message);
    res.status(401).json({ msg: 'Token is not valid' });
  }
}; 