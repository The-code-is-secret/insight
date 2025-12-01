/**
 * Error Handler Middleware
 * 
 * Global error handling middleware for Express application.
 */

const logger = require('../config/logger');
const { HTTP_STATUS } = require('../config/constants');
const { handleSequelizeError, handleMongooseError } = require('../utils/errorUtils');

/**
 * Format error response
 */
const formatErrorResponse = (err, req) => {
  const response = {
    success: false,
    message: err.message || 'Internal server error',
    status: err.status || 'error'
  };
  
  // Add validation errors if present
  if (err.errors && Array.isArray(err.errors)) {
    response.errors = err.errors;
  }
  
  // Add stack trace in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
    response.details = {
      method: req.method,
      path: req.path,
      body: req.body,
      params: req.params,
      query: req.query
    };
  }
  
  return response;
};

/**
 * Global error handler
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.stack = err.stack;
  
  // Log error
  logger.error('Error occurred:', {
    message: error.message,
    stack: error.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userId: req.user?.id
  });
  
  // Handle Sequelize errors
  if (err.name && err.name.startsWith('Sequelize')) {
    error = handleSequelizeError(err);
  }
  
  // Handle Mongoose errors
  if (err.name && (err.name === 'ValidationError' || err.name === 'CastError' || err.code === 11000)) {
    error = handleMongooseError(err);
  }
  
  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    error.message = 'Invalid token';
    error.statusCode = HTTP_STATUS.UNAUTHORIZED;
  }
  
  if (err.name === 'TokenExpiredError') {
    error.message = 'Token expired';
    error.statusCode = HTTP_STATUS.UNAUTHORIZED;
  }
  
  // Handle Multer errors (file upload)
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      error.message = 'File size too large';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      error.message = 'Too many files';
    } else {
      error.message = 'File upload error';
    }
    error.statusCode = HTTP_STATUS.BAD_REQUEST;
  }
  
  // Default to 500 if statusCode is not set
  const statusCode = error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  
  // Send error response
  res.status(statusCode).json(formatErrorResponse(error, req));
};

/**
 * Handle 404 - Not Found
 */
const notFoundHandler = (req, res, next) => {
  const error = {
    message: `Route ${req.originalUrl} not found`,
    statusCode: HTTP_STATUS.NOT_FOUND,
    status: 'fail'
  };
  
  res.status(HTTP_STATUS.NOT_FOUND).json({
    success: false,
    ...error
  });
};

/**
 * Handle unhandled promise rejections
 */
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection:', { reason, promise });
  // In production, you might want to gracefully shut down
  // process.exit(1);
});

/**
 * Handle uncaught exceptions
 */
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  // In production, gracefully shut down
  // process.exit(1);
});

module.exports = {
  errorHandler,
  notFoundHandler
};
