/**
 * Admin Service
 * 
 * Business logic for admin operations and moderation
 */

const { User, Note, MarketplaceListing, Blog, ProfessorReview, CourseReview, FeedPost } = require('../models/postgres');
const { sequelize } = require('../config/database');
const { AppError } = require('../utils/errorUtils');
const logger = require('../config/logger');
const { Op } = require('sequelize');

class AdminService {
  /**
   * Get dashboard statistics
   */
  async getDashboardStats() {
    try {
      const [
        totalUsers,
        activeUsers,
        totalNotes,
        pendingNotes,
        totalListings,
        activeListings,
        totalBlogs,
        publishedBlogs,
        pendingReviews
      ] = await Promise.all([
        User.count(),
        User.count({ where: { is_active: true } }),
        Note.count(),
        Note.count({ where: { approval_status: 'pending' } }),
        MarketplaceListing.count(),
        MarketplaceListing.count({ where: { status: 'active' } }),
        Blog.count(),
        Blog.count({ where: { status: 'published' } }),
        Promise.all([
          ProfessorReview.count({ where: { status: 'pending' } }),
          CourseReview.count({ where: { status: 'pending' } })
        ]).then(([prof, course]) => prof + course)
      ]);

      // Get recent activity
      const recentUsers = await User.findAll({
        order: [['created_at', 'DESC']],
        limit: 5,
        attributes: ['id', 'full_name', 'email', 'created_at']
      });

      // Get content stats by date (last 30 days)
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const contentByDate = await sequelize.query(
        `SELECT date_trunc('day', created_at) as date,
                COUNT(*) as count,
                'notes' as type
         FROM notes
         WHERE created_at >= ?
         GROUP BY date
         UNION ALL
         SELECT date_trunc('day', created_at) as date,
                COUNT(*) as count,
                'blogs' as type
         FROM blogs
         WHERE created_at >= ?
         GROUP BY date
         ORDER BY date DESC`,
        { replacements: [thirtyDaysAgo, thirtyDaysAgo], type: sequelize.QueryTypes.SELECT }
      );

      return {
        users: {
          total: totalUsers,
          active: activeUsers
        },
        notes: {
          total: totalNotes,
          pending: pendingNotes
        },
        marketplace: {
          total: totalListings,
          active: activeListings
        },
        blogs: {
          total: totalBlogs,
          published: publishedBlogs
        },
        reviews: {
          pending: pendingReviews
        },
        recentUsers,
        contentByDate
      };
    } catch (error) {
      logger.error('Error getting dashboard stats:', error);
      throw new AppError('Failed to fetch dashboard statistics', 500);
    }
  }

  /**
   * Get all users with filters
   */
  async getUsers(filters = {}) {
    try {
      const { search, role, is_active, page = 1, limit = 20 } = filters;
      
      const where = {};
      if (search) {
        where[Op.or] = [
          { full_name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          { roll_number: { [Op.iLike]: `%${search}%` } }
        ];
      }
      if (role) where.role = role;
      if (is_active !== undefined) where.is_active = is_active;

      const offset = (page - 1) * limit;
      const { count, rows } = await User.findAndCountAll({
        where,
        limit,
        offset,
        order: [['created_at', 'DESC']],
        attributes: { exclude: ['password_hash'] }
      });

      return {
        users: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting users:', error);
      throw new AppError('Failed to fetch users', 500);
    }
  }

  /**
   * Update user role
   */
  async updateUserRole(userId, newRole, adminId) {
    try {
      const user = await User.findByPk(userId);

      if (!user) {
        throw new AppError('User not found', 404);
      }

      await user.update({ role: newRole });

      logger.info(`User ${userId} role updated to ${newRole} by admin ${adminId}`);

      return user;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error updating user role:', error);
      throw new AppError('Failed to update user role', 500);
    }
  }

  /**
   * Ban/Unban user
   */
  async toggleUserBan(userId, adminId) {
    try {
      const user = await User.findByPk(userId);

      if (!user) {
        throw new AppError('User not found', 404);
      }

      await user.update({ is_active: !user.is_active });

      logger.info(`User ${userId} ${user.is_active ? 'unbanned' : 'banned'} by admin ${adminId}`);

      return { 
        message: user.is_active ? 'User unbanned successfully' : 'User banned successfully',
        is_active: user.is_active
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error toggling user ban:', error);
      throw new AppError('Failed to update user status', 500);
    }
  }

  /**
   * Get pending content for moderation
   */
  async getPendingContent(type, page = 1, limit = 20) {
    try {
      let Model, where, include;
      
      switch (type) {
        case 'notes':
          Model = Note;
          where = { approval_status: 'pending' };
          include = [
            { model: User, as: 'uploader', attributes: ['id', 'full_name', 'email'] }
          ];
          break;
        case 'professor_reviews':
          Model = ProfessorReview;
          where = { status: 'pending' };
          include = [
            { model: User, as: 'reviewer', attributes: ['id', 'full_name'] }
          ];
          break;
        case 'course_reviews':
          Model = CourseReview;
          where = { status: 'pending' };
          include = [
            { model: User, as: 'reviewer', attributes: ['id', 'full_name'] }
          ];
          break;
        default:
          throw new AppError('Invalid content type', 400);
      }

      const offset = (page - 1) * limit;
      const { count, rows } = await Model.findAndCountAll({
        where,
        limit,
        offset,
        order: [['created_at', 'ASC']],
        include
      });

      return {
        content: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error getting pending content:', error);
      throw new AppError('Failed to fetch pending content', 500);
    }
  }

  /**
   * Approve content
   */
  async approveContent(type, contentId, adminId) {
    try {
      let Model, updateData;
      
      switch (type) {
        case 'note':
          Model = Note;
          updateData = { 
            approval_status: 'approved',
            approved_by: adminId,
            approval_date: new Date()
          };
          break;
        case 'professor_review':
          Model = ProfessorReview;
          updateData = {
            status: 'approved',
            moderated_by: adminId,
            moderated_at: new Date()
          };
          break;
        case 'course_review':
          Model = CourseReview;
          updateData = {
            status: 'approved',
            moderated_by: adminId,
            moderated_at: new Date()
          };
          break;
        default:
          throw new AppError('Invalid content type', 400);
      }

      const content = await Model.findByPk(contentId);
      if (!content) {
        throw new AppError('Content not found', 404);
      }

      await content.update(updateData);

      logger.info(`${type} ${contentId} approved by admin ${adminId}`);

      return { message: 'Content approved successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error approving content:', error);
      throw new AppError('Failed to approve content', 500);
    }
  }

  /**
   * Reject content
   */
  async rejectContent(type, contentId, adminId, reason) {
    try {
      let Model, updateData;
      
      switch (type) {
        case 'note':
          Model = Note;
          updateData = { 
            approval_status: 'rejected',
            approved_by: adminId,
            approval_date: new Date(),
            rejection_reason: reason
          };
          break;
        case 'professor_review':
          Model = ProfessorReview;
          updateData = {
            status: 'rejected',
            moderated_by: adminId,
            moderated_at: new Date(),
            rejection_reason: reason
          };
          break;
        case 'course_review':
          Model = CourseReview;
          updateData = {
            status: 'rejected',
            moderated_by: adminId,
            moderated_at: new Date(),
            rejection_reason: reason
          };
          break;
        default:
          throw new AppError('Invalid content type', 400);
      }

      const content = await Model.findByPk(contentId);
      if (!content) {
        throw new AppError('Content not found', 404);
      }

      await content.update(updateData);

      logger.info(`${type} ${contentId} rejected by admin ${adminId}`);

      return { message: 'Content rejected successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error rejecting content:', error);
      throw new AppError('Failed to reject content', 500);
    }
  }

  /**
   * Delete content (hard delete)
   */
  async deleteContent(type, contentId, adminId) {
    try {
      let Model;
      
      switch (type) {
        case 'note':
          Model = Note;
          break;
        case 'listing':
          Model = MarketplaceListing;
          break;
        case 'blog':
          Model = Blog;
          break;
        case 'post':
          Model = FeedPost;
          break;
        default:
          throw new AppError('Invalid content type', 400);
      }

      const content = await Model.findByPk(contentId);
      if (!content) {
        throw new AppError('Content not found', 404);
      }

      await content.destroy();

      logger.info(`${type} ${contentId} deleted by admin ${adminId}`);

      return { message: 'Content deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error deleting content:', error);
      throw new AppError('Failed to delete content', 500);
    }
  }

  /**
   * Get system logs
   */
  async getSystemLogs(filters = {}) {
    try {
      const { level, page = 1, limit = 50 } = filters;
      
      // This would typically query from a logging database or service
      // For now, return empty array
      return {
        logs: [],
        pagination: {
          total: 0,
          page,
          pages: 0,
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting system logs:', error);
      throw new AppError('Failed to fetch system logs', 500);
    }
  }

  /**
   * Get reported content
   */
  async getReportedContent(page = 1, limit = 20) {
    try {
      // This would query a reports table
      // For now, return empty array
      return {
        reports: [],
        pagination: {
          total: 0,
          page,
          pages: 0,
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting reported content:', error);
      throw new AppError('Failed to fetch reported content', 500);
    }
  }
}

module.exports = new AdminService();
