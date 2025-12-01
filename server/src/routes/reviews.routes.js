/**
 * Review Routes
 * 
 * API endpoints for professor and course reviews.
 */

const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');
const { validateReview } = require('../validators/reviewValidator');

// Public routes
router.get('/professors/:professorId', reviewController.getProfessorReviews);
router.get('/professors/:professorId/stats', reviewController.getProfessorStats);
router.get('/professors/top-rated', reviewController.getTopRatedProfessors);

router.get('/courses/:courseId', reviewController.getCourseReviews);
router.get('/courses/:courseId/stats', reviewController.getCourseStats);
router.get('/courses/top-rated', reviewController.getTopRatedCourses);

// Protected routes
router.use(authenticate);

router.post('/professors', validateReview, reviewController.createProfessorReview);
router.post('/courses', validateReview, reviewController.createCourseReview);
router.put('/:id', reviewController.updateReview);
router.delete('/:id', reviewController.deleteReview);
router.post('/:id/helpful', reviewController.voteHelpful);
router.post('/:id/report', reviewController.reportReview);

module.exports = router;
