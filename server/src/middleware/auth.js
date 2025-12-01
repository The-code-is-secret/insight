/**
 * Authentication Middleware
 * 
 * Middleware to protect routes and verify JWT tokens.
 */

const { verifyAccessToken } = require('../config/jwt');
const { AuthenticationError, AuthorizationError } = require('../utils/errorUtils');
const { ROLES } = require('../config/constants');
const logger = require('../config/logger');

/**
 * Verify JWT token and attach user to request
 */
const authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('No token provided');
    }
    
    const token = authHeader.substring(7);
    
    // Verify token
    const decoded = verifyAccessToken(token);
    
    // Attach user info to request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      sessionId: decoded.sessionId
    };
    
    next();
  } catch (error) {
    if (error.message === 'Access token expired') {
      return next(new AuthenticationError('Token expired'));
    }
    
    if (error.message === 'Invalid access token') {
      return next(new AuthenticationError('Invalid token'));
    }
    
    logger.error('Authentication error:', error);
    next(new AuthenticationError());
  }
};

/**
 * Optional authentication - doesn't fail if no token
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyAccessToken(token);
      
      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
        sessionId: decoded.sessionId
      };
    }
    
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

/**
 * Check if user has required role
 * @param  {...string} roles - Allowed roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AuthenticationError());
    }
    
    if (!roles.includes(req.user.role)) {
      return next(new AuthorizationError('Insufficient permissions'));
    }
    
    next();
  };
};

/**
 * Check if user is admin
 */
const isAdmin = authorize(ROLES.ADMIN);

/**
 * Check if user is moderator or admin
 */
const isModerator = authorize(ROLES.MODERATOR, ROLES.ADMIN);

/**
 * Check if user owns the resource or is admin
 * @param {Function} getOwnerId - Function to extract owner ID from request
 */
const isOwnerOrAdmin = (getOwnerId) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return next(new AuthenticationError());
      }
      
      // Admins can access any resource
      if (req.user.role === ROLES.ADMIN) {
        return next();
      }
      
      // Get owner ID from request
      const ownerId = await getOwnerId(req);
      
      if (req.user.id !== ownerId) {
        return next(new AuthorizationError('Not authorized to access this resource'));
      }
      
      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Verify email is confirmed
 */
const requireEmailVerified = (req, res, next) => {
  if (!req.user) {
    return next(new AuthenticationError());
  }
  
  // This would check the user's email_verified status from database
  // For now, we'll assume it's in the token or needs to be checked
  // Implementation depends on how you want to handle this
  
  next();
};

module.exports = {
  authenticate,
  optionalAuth,
  authorize,
  isAdmin,
  isModerator,
  isOwnerOrAdmin,
  requireEmailVerified
};
