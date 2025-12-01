/**
 * Review Validator
 * 
 * Validation rules for professor and course reviews.
 */

const { body, param } = require('express-validator');

const validateProfessorReview = [
  body('professor_id')
    .notEmpty().withMessage('Professor ID is required')
    .isUUID().withMessage('Invalid professor ID'),
  
  body('subject_id')
    .notEmpty().withMessage('Subject ID is required')
    .isUUID().withMessage('Invalid subject ID'),
  
  body('teaching_quality_rating')
    .notEmpty().withMessage('Teaching quality rating is required')
    .isFloat({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  
  body('accessibility_rating')
    .notEmpty().withMessage('Accessibility rating is required')
    .isFloat({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  
  body('grading_fairness_rating')
    .notEmpty().withMessage('Grading fairness rating is required')
    .isFloat({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  
  body('course_content_rating')
    .notEmpty().withMessage('Course content rating is required')
    .isFloat({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  
  body('would_take_again')
    .notEmpty().withMessage('would_take_again is required')
    .isBoolean().withMessage('would_take_again must be a boolean'),
  
  body('attendance_mandatory')
    .optional()
    .isBoolean().withMessage('attendance_mandatory must be a boolean'),
  
  body('review_text')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Review text must not exceed 2000 characters'),
  
  body('academic_year')
    .notEmpty().withMessage('Academic year is required')
    .matches(/^\d{4}-\d{4}$/).withMessage('Academic year must be in format YYYY-YYYY')
];

const validateCourseReview = [
  body('subject_id')
    .notEmpty().withMessage('Subject ID is required')
    .isUUID().withMessage('Invalid subject ID'),
  
  body('difficulty_rating')
    .notEmpty().withMessage('Difficulty rating is required')
    .isFloat({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  
  body('workload_rating')
    .notEmpty().withMessage('Workload rating is required')
    .isFloat({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  
  body('career_relevance_rating')
    .notEmpty().withMessage('Career relevance rating is required')
    .isFloat({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  
  body('review_text')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Review text must not exceed 2000 characters'),
  
  body('tips')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Tips must not exceed 1000 characters'),
  
  body('time_commitment_hours')
    .optional()
    .isInt({ min: 0, max: 168 }).withMessage('Time commitment must be between 0 and 168 hours per week'),
  
  body('batch_year')
    .notEmpty().withMessage('Batch year is required')
    .isInt({ min: 2000, max: 2100 }).withMessage('Invalid batch year')
];

const validateReviewUpdate = [
  param('id').isUUID().withMessage('Invalid review ID'),
  
  body('review_text')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Review text must not exceed 2000 characters'),
  
  body('tips')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Tips must not exceed 1000 characters')
];

const validateReview = [
  ...validateProfessorReview
];

module.exports = {
  validateProfessorReview,
  validateCourseReview,
  validateReviewUpdate,
  validateReview
};
