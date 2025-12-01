/**
 * Request Logging Middleware
 * 
 * Logs HTTP requests using Morgan and Winston.
 */

const morgan = require('morgan');
const logger = require('../config/logger');

/**
 * Morgan token for user ID
 */
morgan.token('user-id', (req) => {
  return req.user?.id || 'anonymous';
});

/**
 * Morgan token for user role
 */
morgan.token('user-role', (req) => {
  return req.user?.role || 'guest';
});

/**
 * Custom Morgan format
 */
const morganFormat = process.env.NODE_ENV === 'development'
  ? ':method :url :status :response-time ms - :res[content-length] [:user-id]'
  : ':remote-addr - :user-id [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time ms';

/**
 * Morgan middleware with Winston stream
 */
const requestLogger = morgan(morganFormat, {
  stream: logger.stream,
  skip: (req, res) => {
    // Skip logging for health check endpoints
    return req.url === '/health' || req.url === '/api/health';
  }
});

/**
 * Log successful responses
 */
const logSuccess = (req, res, next) => {
  const originalSend = res.send;
  
  res.send = function (data) {
    res.send = originalSend;
    
    if (res.statusCode >= 200 && res.statusCode < 300) {
      logger.info('Request successful', {
        method: req.method,
        url: req.originalUrl,
        status: res.statusCode,
        userId: req.user?.id,
        responseTime: Date.now() - req.startTime
      });
    }
    
    return res.send(data);
  };
  
  req.startTime = Date.now();
  next();
};

/**
 * Log request body for debugging (dev only)
 */
const logRequestBody = (req, res, next) => {
  if (process.env.NODE_ENV === 'development' && req.body && Object.keys(req.body).length > 0) {
    logger.debug('Request body:', {
      url: req.originalUrl,
      body: req.body
    });
  }
  next();
};

module.exports = {
  requestLogger,
  logSuccess,
  logRequestBody
};
