/**
 * Blog Validator
 * 
 * Validation rules for blog operations.
 */

const { body, param } = require('express-validator');

const validateBlog = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  
  body('content')
    .trim()
    .notEmpty().withMessage('Content is required')
    .isLength({ min: 100, max: 50000 }).withMessage('Content must be between 100 and 50000 characters'),
  
  body('excerpt')
    .optional()
    .trim()
    .isLength({ max: 300 }).withMessage('Excerpt must not exceed 300 characters'),
  
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn([
      'academic',
      'campus_life',
      'technology',
      'career',
      'events',
      'tips_tricks',
      'personal',
      'other'
    ]).withMessage('Invalid category'),
  
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array')
    .custom((tags) => {
      return tags.length <= 10 && tags.every(tag => typeof tag === 'string' && tag.length <= 30);
    }).withMessage('Maximum 10 tags allowed, each max 30 characters'),
  
  body('cover_image')
    .optional()
    .trim()
    .isURL().withMessage('Cover image must be a valid URL'),
  
  body('status')
    .optional()
    .isIn(['draft', 'published']).withMessage('Status must be draft or published')
];

const validateBlogUpdate = [
  param('id').isUUID().withMessage('Invalid blog ID'),
  
  body('title')
    .optional()
    .trim()
    .isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  
  body('content')
    .optional()
    .trim()
    .isLength({ min: 100, max: 50000 }).withMessage('Content must be between 100 and 50000 characters'),
  
  body('category')
    .optional()
    .isIn([
      'academic',
      'campus_life',
      'technology',
      'career',
      'events',
      'tips_tricks',
      'personal',
      'other'
    ]).withMessage('Invalid category')
];

const validateBlogComment = [
  body('content')
    .trim()
    .notEmpty().withMessage('Comment content is required')
    .isLength({ min: 1, max: 1000 }).withMessage('Comment must be between 1 and 1000 characters'),
  
  body('parent_comment_id')
    .optional()
    .isUUID().withMessage('Invalid parent comment ID')
];

module.exports = {
  validateBlog,
  validateBlogUpdate,
  validateBlogComment
};
