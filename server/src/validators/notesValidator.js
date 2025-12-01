/**
 * Notes Validator
 * 
 * Validation rules for notes operations.
 */

const { body, param, query } = require('express-validator');

const validateNoteUpload = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Description must not exceed 1000 characters'),
  
  body('subject_id')
    .notEmpty().withMessage('Subject is required')
    .isUUID().withMessage('Invalid subject ID'),
  
  body('note_type')
    .notEmpty().withMessage('Note type is required')
    .isIn(['lecture', 'practical', 'assignment', 'project', 'revision', 'other'])
    .withMessage('Invalid note type'),
  
  body('semester')
    .optional()
    .isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8'),
  
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array')
    .custom((tags) => {
      return tags.every(tag => typeof tag === 'string' && tag.length <= 30);
    }).withMessage('Each tag must be a string with max 30 characters')
];

const validateNoteUpdate = [
  param('id').isUUID().withMessage('Invalid note ID'),
  
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Description must not exceed 1000 characters'),
  
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array')
];

const validateNoteQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  
  query('sort')
    .optional()
    .isIn(['recent', 'popular', 'rating']).withMessage('Invalid sort option')
];

module.exports = {
  validateNoteUpload,
  validateNoteUpdate,
  validateNoteQuery
};
