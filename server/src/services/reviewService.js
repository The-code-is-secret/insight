/**
 * Review Service
 * 
 * Business logic for professor and course reviews
 */

const { Professor, CourseReview, ProfessorReview, Subject, User } = require('../models/postgres');
const { sequelize } = require('../config/database');
const { AppError } = require('../utils/errorUtils');
const logger = require('../config/logger');
const { Op } = require('sequelize');

class ReviewService {
  /**
   * Create professor review
   */
  async createProfessorReview(userId, reviewData) {
    try {
      const { professor_id, subject_id, overall_rating, teaching_quality, communication,
        accessibility, grading_fairness, would_take_again, review_text, is_anonymous } = reviewData;

      // Check if professor exists
      const professor = await Professor.findByPk(professor_id);
      if (!professor) {
        throw new AppError('Professor not found', 404);
      }

      // Check if user already reviewed this professor for this subject
      const existingReview = await ProfessorReview.findOne({
        where: { professor_id, subject_id, reviewer_id: userId }
      });

      if (existingReview) {
        throw new AppError('You have already reviewed this professor for this subject', 400);
      }

      // Create review
      const review = await ProfessorReview.create({
        professor_id,
        subject_id,
        reviewer_id: userId,
        overall_rating,
        teaching_quality,
        communication,
        accessibility,
        grading_fairness,
        would_take_again,
        review_text,
        is_anonymous: is_anonymous || false,
        status: 'pending' // Pending moderation
      });

      logger.info(`Professor review created: ${review.id} by user ${userId}`);

      return review;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error creating professor review:', error);
      throw new AppError('Failed to create review', 500);
    }
  }

  /**
   * Create course review
   */
  async createCourseReview(userId, reviewData) {
    try {
      const { subject_id, overall_rating, difficulty, workload, usefulness,
        would_recommend, review_text, is_anonymous } = reviewData;

      // Check if subject exists
      const subject = await Subject.findByPk(subject_id);
      if (!subject) {
        throw new AppError('Subject not found', 404);
      }

      // Check if user already reviewed this course
      const existingReview = await CourseReview.findOne({
        where: { subject_id, reviewer_id: userId }
      });

      if (existingReview) {
        throw new AppError('You have already reviewed this course', 400);
      }

      // Create review
      const review = await CourseReview.create({
        subject_id,
        reviewer_id: userId,
        overall_rating,
        difficulty,
        workload,
        usefulness,
        would_recommend,
        review_text,
        is_anonymous: is_anonymous || false,
        status: 'pending'
      });

      logger.info(`Course review created: ${review.id} by user ${userId}`);

      return review;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error creating course review:', error);
      throw new AppError('Failed to create review', 500);
    }
  }

  /**
   * Get professor reviews
   */
  async getProfessorReviews(professorId, filters = {}) {
    try {
      const { page = 1, limit = 20, sort = 'recent' } = filters;
      
      const where = { 
        professor_id: professorId,
        status: 'approved'
      };

      let order = [['created_at', 'DESC']];
      if (sort === 'rating_high') order = [['overall_rating', 'DESC']];
      if (sort === 'rating_low') order = [['overall_rating', 'ASC']];
      if (sort === 'helpful') order = [['helpful_count', 'DESC']];

      const offset = (page - 1) * limit;
      const { count, rows } = await ProfessorReview.findAndCountAll({
        where,
        order,
        limit,
        offset,
        include: [
          {
            model: Subject,
            as: 'subject',
            attributes: ['id', 'name', 'code']
          },
          {
            model: User,
            as: 'reviewer',
            attributes: ['id', 'full_name', 'batch_year'],
            // Don't include if anonymous
            required: false
          }
        ]
      });

      // Hide reviewer info for anonymous reviews
      const reviews = rows.map(review => {
        const reviewData = review.toJSON();
        if (reviewData.is_anonymous) {
          reviewData.reviewer = null;
        }
        return reviewData;
      });

      return {
        reviews,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting professor reviews:', error);
      throw new AppError('Failed to fetch reviews', 500);
    }
  }

  /**
   * Get course reviews
   */
  async getCourseReviews(subjectId, filters = {}) {
    try {
      const { page = 1, limit = 20, sort = 'recent' } = filters;
      
      const where = { 
        subject_id: subjectId,
        status: 'approved'
      };

      let order = [['created_at', 'DESC']];
      if (sort === 'rating_high') order = [['overall_rating', 'DESC']];
      if (sort === 'rating_low') order = [['overall_rating', 'ASC']];
      if (sort === 'helpful') order = [['helpful_count', 'DESC']];

      const offset = (page - 1) * limit;
      const { count, rows } = await CourseReview.findAndCountAll({
        where,
        order,
        limit,
        offset,
        include: [
          {
            model: User,
            as: 'reviewer',
            attributes: ['id', 'full_name', 'batch_year'],
            required: false
          }
        ]
      });

      // Hide reviewer info for anonymous reviews
      const reviews = rows.map(review => {
        const reviewData = review.toJSON();
        if (reviewData.is_anonymous) {
          reviewData.reviewer = null;
        }
        return reviewData;
      });

      return {
        reviews,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting course reviews:', error);
      throw new AppError('Failed to fetch reviews', 500);
    }
  }

  /**
   * Get professor statistics
   */
  async getProfessorStats(professorId) {
    try {
      const reviews = await ProfessorReview.findAll({
        where: { professor_id: professorId, status: 'approved' },
        attributes: [
          [sequelize.fn('AVG', sequelize.col('overall_rating')), 'avg_overall'],
          [sequelize.fn('AVG', sequelize.col('teaching_quality')), 'avg_teaching'],
          [sequelize.fn('AVG', sequelize.col('communication')), 'avg_communication'],
          [sequelize.fn('AVG', sequelize.col('accessibility')), 'avg_accessibility'],
          [sequelize.fn('AVG', sequelize.col('grading_fairness')), 'avg_grading'],
          [sequelize.fn('COUNT', sequelize.col('id')), 'total_reviews'],
          [sequelize.fn('SUM', sequelize.cast(sequelize.col('would_take_again'), 'integer')), 'would_take_again_count']
        ],
        raw: true
      });

      const stats = reviews[0];
      const wouldTakeAgainPercentage = stats.total_reviews > 0 
        ? (stats.would_take_again_count / stats.total_reviews * 100).toFixed(1)
        : 0;

      return {
        avgOverall: parseFloat(stats.avg_overall || 0).toFixed(1),
        avgTeaching: parseFloat(stats.avg_teaching || 0).toFixed(1),
        avgCommunication: parseFloat(stats.avg_communication || 0).toFixed(1),
        avgAccessibility: parseFloat(stats.avg_accessibility || 0).toFixed(1),
        avgGrading: parseFloat(stats.avg_grading || 0).toFixed(1),
        totalReviews: parseInt(stats.total_reviews || 0),
        wouldTakeAgainPercentage
      };
    } catch (error) {
      logger.error('Error getting professor stats:', error);
      throw new AppError('Failed to fetch professor statistics', 500);
    }
  }

  /**
   * Get course statistics
   */
  async getCourseStats(subjectId) {
    try {
      const reviews = await CourseReview.findAll({
        where: { subject_id: subjectId, status: 'approved' },
        attributes: [
          [sequelize.fn('AVG', sequelize.col('overall_rating')), 'avg_overall'],
          [sequelize.fn('AVG', sequelize.col('difficulty')), 'avg_difficulty'],
          [sequelize.fn('AVG', sequelize.col('workload')), 'avg_workload'],
          [sequelize.fn('AVG', sequelize.col('usefulness')), 'avg_usefulness'],
          [sequelize.fn('COUNT', sequelize.col('id')), 'total_reviews'],
          [sequelize.fn('SUM', sequelize.cast(sequelize.col('would_recommend'), 'integer')), 'would_recommend_count']
        ],
        raw: true
      });

      const stats = reviews[0];
      const wouldRecommendPercentage = stats.total_reviews > 0 
        ? (stats.would_recommend_count / stats.total_reviews * 100).toFixed(1)
        : 0;

      return {
        avgOverall: parseFloat(stats.avg_overall || 0).toFixed(1),
        avgDifficulty: parseFloat(stats.avg_difficulty || 0).toFixed(1),
        avgWorkload: parseFloat(stats.avg_workload || 0).toFixed(1),
        avgUsefulness: parseFloat(stats.avg_usefulness || 0).toFixed(1),
        totalReviews: parseInt(stats.total_reviews || 0),
        wouldRecommendPercentage
      };
    } catch (error) {
      logger.error('Error getting course stats:', error);
      throw new AppError('Failed to fetch course statistics', 500);
    }
  }

  /**
   * Mark review as helpful
   */
  async markHelpful(reviewId, userId, reviewType = 'professor') {
    try {
      const Model = reviewType === 'professor' ? ProfessorReview : CourseReview;
      const review = await Model.findByPk(reviewId);

      if (!review) {
        throw new AppError('Review not found', 404);
      }

      // Increment helpful count
      await review.increment('helpful_count');

      logger.info(`Review ${reviewId} marked as helpful by user ${userId}`);

      return { message: 'Review marked as helpful', helpful_count: review.helpful_count + 1 };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error marking review as helpful:', error);
      throw new AppError('Failed to mark review as helpful', 500);
    }
  }

  /**
   * Get all professors with ratings
   */
  async getAllProfessors(filters = {}) {
    try {
      const { search, branch_id, page = 1, limit = 20 } = filters;
      
      const where = {};
      if (search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { department: { [Op.iLike]: `%${search}%` } }
        ];
      }
      if (branch_id) where.branch_id = branch_id;

      const offset = (page - 1) * limit;
      const { count, rows } = await Professor.findAndCountAll({
        where,
        limit,
        offset,
        order: [['name', 'ASC']]
      });

      // Get stats for each professor
      const professorsWithStats = await Promise.all(
        rows.map(async (prof) => {
          const stats = await this.getProfessorStats(prof.id);
          return {
            ...prof.toJSON(),
            ...stats
          };
        })
      );

      return {
        professors: professorsWithStats,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting all professors:', error);
      throw new AppError('Failed to fetch professors', 500);
    }
  }

  /**
   * Get all subjects with ratings
   */
  async getAllSubjects(filters = {}) {
    try {
      const { search, branch_id, semester, page = 1, limit = 20 } = filters;
      
      const where = {};
      if (search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { code: { [Op.iLike]: `%${search}%` } }
        ];
      }
      if (branch_id) where.branch_id = branch_id;
      if (semester) where.semester = semester;

      const offset = (page - 1) * limit;
      const { count, rows } = await Subject.findAndCountAll({
        where,
        limit,
        offset,
        order: [['semester', 'ASC'], ['name', 'ASC']]
      });

      // Get stats for each subject
      const subjectsWithStats = await Promise.all(
        rows.map(async (subject) => {
          const stats = await this.getCourseStats(subject.id);
          return {
            ...subject.toJSON(),
            ...stats
          };
        })
      );

      return {
        subjects: subjectsWithStats,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting all subjects:', error);
      throw new AppError('Failed to fetch subjects', 500);
    }
  }

  /**
   * Approve review (admin only)
   */
  async approveReview(reviewId, reviewType, adminId) {
    try {
      const Model = reviewType === 'professor' ? ProfessorReview : CourseReview;
      const review = await Model.findByPk(reviewId);

      if (!review) {
        throw new AppError('Review not found', 404);
      }

      await review.update({
        status: 'approved',
        moderated_by: adminId,
        moderated_at: new Date()
      });

      logger.info(`Review ${reviewId} approved by admin ${adminId}`);

      return review;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error approving review:', error);
      throw new AppError('Failed to approve review', 500);
    }
  }

  /**
   * Reject review (admin only)
   */
  async rejectReview(reviewId, reviewType, adminId, reason) {
    try {
      const Model = reviewType === 'professor' ? ProfessorReview : CourseReview;
      const review = await Model.findByPk(reviewId);

      if (!review) {
        throw new AppError('Review not found', 404);
      }

      await review.update({
        status: 'rejected',
        moderated_by: adminId,
        moderated_at: new Date(),
        rejection_reason: reason
      });

      logger.info(`Review ${reviewId} rejected by admin ${adminId}`);

      return review;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error rejecting review:', error);
      throw new AppError('Failed to reject review', 500);
    }
  }
}

module.exports = new ReviewService();
