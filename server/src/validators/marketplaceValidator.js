/**
 * Marketplace Validator
 * 
 * Validation rules for marketplace operations.
 */

const { body, param } = require('express-validator');

const validateListing = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 150 }).withMessage('Title must be between 3 and 150 characters'),
  
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ min: 10, max: 2000 }).withMessage('Description must be between 10 and 2000 characters'),
  
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(['books', 'electronics', 'furniture', 'stationery', 'clothing', 'sports', 'other'])
    .withMessage('Invalid category'),
  
  body('price')
    .notEmpty().withMessage('Price is required')
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  
  body('condition')
    .notEmpty().withMessage('Condition is required')
    .isIn(['new', 'like_new', 'good', 'fair', 'poor'])
    .withMessage('Invalid condition'),
  
  body('is_negotiable')
    .optional()
    .isBoolean().withMessage('is_negotiable must be a boolean'),
  
  body('location')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Location must not exceed 200 characters'),
  
  body('contact_preferences')
    .optional()
    .isObject().withMessage('contact_preferences must be an object')
];

const validateListingUpdate = [
  param('id').isUUID().withMessage('Invalid listing ID'),
  
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 150 }).withMessage('Title must be between 3 and 150 characters'),
  
  body('price')
    .optional()
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  
  body('status')
    .optional()
    .isIn(['active', 'sold', 'reserved', 'expired'])
    .withMessage('Invalid status')
];

module.exports = {
  validateListing,
  validateListingUpdate
};
