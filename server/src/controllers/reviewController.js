/**
 * Review Controller
 * 
 * Handles professor and course reviews operations.
 */

const reviewService = require('../services/reviewService');
const { validationResult } = require('express-validator');

class ReviewController {
  /**
   * Create professor review
   * @route POST /api/reviews/professors
   * @access Private
   */
  async createProfessorReview(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const userId = req.user.id;
      const reviewData = req.body;

      const review = await reviewService.createProfessorReview(userId, reviewData);
      res.status(201).json({ success: true, message: 'Professor review submitted successfully', data: review });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get professor reviews
   * @route GET /api/reviews/professors/:professorId
   * @access Public
   */
  async getProfessorReviews(req, res, next) {
    try {
      const { professorId } = req.params;
      const { sort = 'recent', page = 1, limit = 20 } = req.query;

      const reviews = await reviewService.getProfessorReviews(professorId, {
        sort, page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: reviews });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create course review
   * @route POST /api/reviews/courses
   * @access Private
   */
  async createCourseReview(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const userId = req.user.id;
      const reviewData = req.body;

      const review = await reviewService.createCourseReview(userId, reviewData);
      res.status(201).json({ success: true, message: 'Course review submitted successfully', data: review });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get course reviews
   * @route GET /api/reviews/courses/:courseId
   * @access Public
   */
  async getCourseReviews(req, res, next) {
    try {
      const { courseId } = req.params;
      const { sort = 'recent', page = 1, limit = 20 } = req.query;

      const reviews = await reviewService.getCourseReviews(courseId, {
        sort, page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: reviews });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update review
   * @route PUT /api/reviews/:id
   * @access Private (Owner only)
   */
  async updateReview(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;

      const review = await reviewService.updateReview(id, userId, updates);
      res.json({ success: true, message: 'Review updated successfully', data: review });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete review
   * @route DELETE /api/reviews/:id
   * @access Private (Owner or Admin)
   */
  async deleteReview(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await reviewService.deleteReview(id, userId, userRole);
      res.json({ success: true, message: 'Review deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Vote helpful
   * @route POST /api/reviews/:id/helpful
   * @access Private
   */
  async voteHelpful(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { helpful } = req.body; // true or false

      const result = await reviewService.voteHelpful(id, userId, helpful);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Report review
   * @route POST /api/reviews/:id/report
   * @access Private
   */
  async reportReview(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { reason, description } = req.body;

      await reviewService.reportReview(id, userId, { reason, description });
      res.json({ success: true, message: 'Review reported successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get professor statistics
   * @route GET /api/reviews/professors/:professorId/stats
   * @access Public
   */
  async getProfessorStats(req, res, next) {
    try {
      const { professorId } = req.params;
      const stats = await reviewService.getProfessorStats(professorId);
      res.json({ success: true, data: stats });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get course statistics
   * @route GET /api/reviews/courses/:courseId/stats
   * @access Public
   */
  async getCourseStats(req, res, next) {
    try {
      const { courseId } = req.params;
      const stats = await reviewService.getCourseStats(courseId);
      res.json({ success: true, data: stats });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get top rated professors
   * @route GET /api/reviews/professors/top-rated
   * @access Public
   */
  async getTopRatedProfessors(req, res, next) {
    try {
      const { branch, limit = 10 } = req.query;

      const professors = await reviewService.getTopRatedProfessors({
        branch, limit: parseInt(limit)
      });

      res.json({ success: true, data: professors });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get top rated courses
   * @route GET /api/reviews/courses/top-rated
   * @access Public
   */
  async getTopRatedCourses(req, res, next) {
    try {
      const { branch, limit = 10 } = req.query;

      const courses = await reviewService.getTopRatedCourses({
        branch, limit: parseInt(limit)
      });

      res.json({ success: true, data: courses });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ReviewController();
