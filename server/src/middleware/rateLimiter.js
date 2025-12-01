/**
 * Rate Limiting Middleware
 * 
 * Implements rate limiting using Redis for distributed rate limiting.
 */

const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const { redisClient } = require('../config/database');
const { RATE_LIMITS, HTTP_STATUS } = require('../config/constants');
const logger = require('../config/logger');

/**
 * Create rate limiter with Redis store
 */
const createRateLimiter = (options = {}) => {
  const defaultOptions = {
    windowMs: options.windowMs || RATE_LIMITS.API.windowMs,
    max: options.max || RATE_LIMITS.API.max,
    standardHeaders: true,
    legacyHeaders: false,
    message: options.message || 'Too many requests, please try again later',
    statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
    handler: (req, res) => {
      logger.warn('Rate limit exceeded:', {
        ip: req.ip,
        path: req.path,
        userId: req.user?.id
      });
      
      res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json({
        success: false,
        message: options.message || 'Too many requests, please try again later',
        retryAfter: Math.ceil(options.windowMs / 1000)
      });
    }
  };
  
  // Use Redis store if available
  if (redisClient.isOpen) {
    defaultOptions.store = new RedisStore({
      client: redisClient,
      prefix: 'ratelimit:'
    });
  }
  
  return rateLimit(defaultOptions);
};

/**
 * Rate limiter for authentication endpoints
 */
const authLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.AUTH.windowMs,
  max: RATE_LIMITS.AUTH.max,
  message: 'Too many authentication attempts, please try again later',
  skipSuccessfulRequests: true // Don't count successful login attempts
});

/**
 * Rate limiter for file upload endpoints
 */
const uploadLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.UPLOAD.windowMs,
  max: RATE_LIMITS.UPLOAD.max,
  message: 'Too many file uploads, please try again later'
});

/**
 * Rate limiter for search endpoints
 */
const searchLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.SEARCH.windowMs,
  max: RATE_LIMITS.SEARCH.max,
  message: 'Too many search requests, please slow down'
});

/**
 * General API rate limiter
 */
const apiLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.API.windowMs,
  max: RATE_LIMITS.API.max,
  message: 'Too many requests from this IP, please try again later'
});

/**
 * Strict rate limiter for sensitive operations
 */
const strictLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // 3 requests
  message: 'Too many attempts, please try again later'
});

/**
 * Custom rate limiter based on user ID
 */
const userRateLimiter = (options = {}) => {
  return rateLimit({
    ...options,
    keyGenerator: (req) => {
      // Use user ID if authenticated, otherwise use IP
      return req.user?.id || req.ip;
    },
    store: redisClient.isOpen ? new RedisStore({
      client: redisClient,
      prefix: 'ratelimit:user:'
    }) : undefined
  });
};

module.exports = {
  createRateLimiter,
  authLimiter,
  uploadLimiter,
  searchLimiter,
  apiLimiter,
  strictLimiter,
  userRateLimiter
};
