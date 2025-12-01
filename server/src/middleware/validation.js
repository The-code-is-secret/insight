/**
 * Request Validation Middleware
 * 
 * Middleware for validating request data using express-validator.
 */

const { validationResult } = require('express-validator');
const { ValidationError } = require('../utils/errorUtils');
const { HTTP_STATUS } = require('../config/constants');

/**
 * Validate request and return errors if any
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(error => ({
      field: error.path || error.param,
      message: error.msg,
      value: error.value
    }));
    
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors
    });
  }
  
  next();
};

/**
 * Sanitize request body by removing undefined values
 */
const sanitizeBody = (req, res, next) => {
  if (req.body) {
    Object.keys(req.body).forEach(key => {
      if (req.body[key] === undefined || req.body[key] === null || req.body[key] === '') {
        delete req.body[key];
      }
    });
  }
  next();
};

/**
 * Pagination middleware - adds pagination params to request
 */
const pagination = (req, res, next) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(Math.max(1, parseInt(req.query.limit) || 20), 100);
  const offset = (page - 1) * limit;
  
  req.pagination = {
    page,
    limit,
    offset
  };
  
  next();
};

/**
 * Sort middleware - adds sorting params to request
 */
const sorting = (allowedFields = []) => {
  return (req, res, next) => {
    const sortBy = req.query.sortBy || 'created_at';
    const order = req.query.order?.toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    
    // Validate sort field
    if (allowedFields.length > 0 && !allowedFields.includes(sortBy)) {
      req.sorting = {
        sortBy: 'created_at',
        order: 'DESC'
      };
    } else {
      req.sorting = {
        sortBy,
        order
      };
    }
    
    next();
  };
};

/**
 * Cache middleware - adds cache control headers
 */
const cacheControl = (maxAge = 300) => {
  return (req, res, next) => {
    res.set('Cache-Control', `public, max-age=${maxAge}`);
    next();
  };
};

/**
 * No cache middleware
 */
const noCache = (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
};

module.exports = {
  validate,
  sanitizeBody,
  pagination,
  sorting,
  cacheControl,
  noCache
};
