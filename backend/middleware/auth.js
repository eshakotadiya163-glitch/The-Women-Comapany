const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  
  console.log(`[Auth Middleware] Checking auth for ${req.method} ${req.originalUrl}`);
  console.log(`[Auth Middleware] Auth Header present:`, !!req.headers.authorization);

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      console.log(`[Auth Middleware] Extracted Token: ${token.substring(0, 15)}...`);

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log(`[Auth Middleware] Token verified for User ID: ${decoded.id}`);

      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        console.warn(`[Auth Middleware] User not found for ID: ${decoded.id}`);
        return res.status(401).json({ message: 'Not authorized, user no longer exists' });
      }

      console.log(`[Auth Middleware] User authorized: ${req.user.email}`);
      return next();
    } catch (error) {
      console.error(`[Auth Middleware] Token validation failed:`, error.message);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    console.warn(`[Auth Middleware] No token provided in request`);
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as an admin' });
  }
};

module.exports = { protect, admin };
