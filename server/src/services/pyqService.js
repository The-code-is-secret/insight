/**
 * PYQ (Previous Year Questions) Service
 * 
 * Business logic for managing previous year question papers
 */

const { Pyq, Subject, User } = require('../models/postgres');
const storageService = require('./storageService');
const { AppError } = require('../utils/errorUtils');
const logger = require('../config/logger');
const { Op } = require('sequelize');

class PyqService {
  /**
   * Upload a new PYQ
   */
  async uploadPyq(userId, pyqData, file) {
    try {
      if (!file) {
        throw new AppError('PYQ file is required', 400);
      }

      // Upload file to storage
      const fileUrl = await storageService.uploadFile(file, 'pyqs');

      // Create PYQ record
      const pyq = await Pyq.create({
        ...pyqData,
        file_url: fileUrl,
        uploader_id: userId,
        approval_status: 'pending', // Requires admin approval
        downloads: 0
      });

      // Load relations
      await pyq.reload({
        include: [
          { model: Subject, as: 'subject' },
          { model: User, as: 'uploader', attributes: ['id', 'full_name'] }
        ]
      });

      logger.info(`PYQ uploaded by user ${userId}`);

      return pyq;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error uploading PYQ:', error);
      throw new AppError('Failed to upload PYQ', 500);
    }
  }

  /**
   * Get PYQs with filters
   */
  async getPyqs(filters = {}) {
    try {
      const {
        subject_id,
        exam_type,
        year,
        semester,
        search,
        approval_status = 'approved', // Only show approved by default
        page = 1,
        limit = 20
      } = filters;

      const where = { approval_status };

      if (subject_id) where.subject_id = subject_id;
      if (exam_type) where.exam_type = exam_type;
      if (year) where.year = year;
      if (semester) where.semester = semester;
      if (search) {
        where[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const offset = (page - 1) * limit;
      const { count, rows } = await Pyq.findAndCountAll({
        where,
        limit,
        offset,
        order: [['year', 'DESC'], ['created_at', 'DESC']],
        include: [
          { model: Subject, as: 'subject' },
          { model: User, as: 'uploader', attributes: ['id', 'full_name'] }
        ]
      });

      return {
        pyqs: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting PYQs:', error);
      throw new AppError('Failed to fetch PYQs', 500);
    }
  }

  /**
   * Get PYQ by ID
   */
  async getPyqById(pyqId) {
    try {
      const pyq = await Pyq.findByPk(pyqId, {
        include: [
          { model: Subject, as: 'subject' },
          { model: User, as: 'uploader', attributes: ['id', 'full_name'] }
        ]
      });

      if (!pyq) {
        throw new AppError('PYQ not found', 404);
      }

      return pyq;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error getting PYQ:', error);
      throw new AppError('Failed to fetch PYQ', 500);
    }
  }

  /**
   * Download PYQ (increment download count)
   */
  async downloadPyq(pyqId, userId) {
    try {
      const pyq = await Pyq.findByPk(pyqId);

      if (!pyq) {
        throw new AppError('PYQ not found', 404);
      }

      if (pyq.approval_status !== 'approved') {
        throw new AppError('PYQ is not approved yet', 403);
      }

      // Increment download count
      await pyq.increment('downloads');

      logger.info(`PYQ ${pyqId} downloaded by user ${userId}`);

      return {
        file_url: pyq.file_url,
        filename: pyq.title + '.pdf'
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error downloading PYQ:', error);
      throw new AppError('Failed to download PYQ', 500);
    }
  }

  /**
   * Update PYQ
   */
  async updatePyq(pyqId, userId, updateData, newFile) {
    try {
      const pyq = await Pyq.findByPk(pyqId);

      if (!pyq) {
        throw new AppError('PYQ not found', 404);
      }

      // Only uploader can update
      if (pyq.uploader_id !== userId) {
        throw new AppError('You can only update your own PYQs', 403);
      }

      // Upload new file if provided
      if (newFile) {
        // Delete old file
        await storageService.deleteFile(pyq.file_url);
        
        // Upload new file
        updateData.file_url = await storageService.uploadFile(newFile, 'pyqs');
        
        // Reset approval status if file changed
        updateData.approval_status = 'pending';
      }

      await pyq.update(updateData);

      await pyq.reload({
        include: [
          { model: Subject, as: 'subject' },
          { model: User, as: 'uploader', attributes: ['id', 'full_name'] }
        ]
      });

      logger.info(`PYQ ${pyqId} updated by user ${userId}`);

      return pyq;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error updating PYQ:', error);
      throw new AppError('Failed to update PYQ', 500);
    }
  }

  /**
   * Delete PYQ
   */
  async deletePyq(pyqId, userId) {
    try {
      const pyq = await Pyq.findByPk(pyqId);

      if (!pyq) {
        throw new AppError('PYQ not found', 404);
      }

      // Only uploader can delete
      if (pyq.uploader_id !== userId) {
        throw new AppError('You can only delete your own PYQs', 403);
      }

      // Delete file from storage
      await storageService.deleteFile(pyq.file_url);

      // Delete record
      await pyq.destroy();

      logger.info(`PYQ ${pyqId} deleted by user ${userId}`);

      return { message: 'PYQ deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error deleting PYQ:', error);
      throw new AppError('Failed to delete PYQ', 500);
    }
  }

  /**
   * Get user's uploaded PYQs
   */
  async getUserPyqs(userId, page = 1, limit = 20) {
    try {
      const offset = (page - 1) * limit;
      const { count, rows } = await Pyq.findAndCountAll({
        where: { uploader_id: userId },
        limit,
        offset,
        order: [['created_at', 'DESC']],
        include: [
          { model: Subject, as: 'subject' }
        ]
      });

      return {
        pyqs: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting user PYQs:', error);
      throw new AppError('Failed to fetch user PYQs', 500);
    }
  }

  /**
   * Approve PYQ (Admin only)
   */
  async approvePyq(pyqId, adminId) {
    try {
      const pyq = await Pyq.findByPk(pyqId);

      if (!pyq) {
        throw new AppError('PYQ not found', 404);
      }

      await pyq.update({
        approval_status: 'approved',
        approved_by: adminId,
        approval_date: new Date()
      });

      logger.info(`PYQ ${pyqId} approved by admin ${adminId}`);

      return { message: 'PYQ approved successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error approving PYQ:', error);
      throw new AppError('Failed to approve PYQ', 500);
    }
  }

  /**
   * Reject PYQ (Admin only)
   */
  async rejectPyq(pyqId, adminId, reason) {
    try {
      const pyq = await Pyq.findByPk(pyqId);

      if (!pyq) {
        throw new AppError('PYQ not found', 404);
      }

      await pyq.update({
        approval_status: 'rejected',
        approved_by: adminId,
        approval_date: new Date(),
        rejection_reason: reason
      });

      logger.info(`PYQ ${pyqId} rejected by admin ${adminId}`);

      return { message: 'PYQ rejected successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error rejecting PYQ:', error);
      throw new AppError('Failed to reject PYQ', 500);
    }
  }

  /**
   * Get PYQ statistics
   */
  async getPyqStats() {
    try {
      const [totalPyqs, approvedPyqs, pendingPyqs, totalDownloads] = await Promise.all([
        Pyq.count(),
        Pyq.count({ where: { approval_status: 'approved' } }),
        Pyq.count({ where: { approval_status: 'pending' } }),
        Pyq.sum('downloads') || 0
      ]);

      // Get top downloaded PYQs
      const topPyqs = await Pyq.findAll({
        where: { approval_status: 'approved' },
        order: [['downloads', 'DESC']],
        limit: 5,
        include: [
          { model: Subject, as: 'subject' }
        ]
      });

      return {
        total: totalPyqs,
        approved: approvedPyqs,
        pending: pendingPyqs,
        totalDownloads,
        topPyqs
      };
    } catch (error) {
      logger.error('Error getting PYQ stats:', error);
      throw new AppError('Failed to fetch PYQ statistics', 500);
    }
  }
}

module.exports = new PyqService();
