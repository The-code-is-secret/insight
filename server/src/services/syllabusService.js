/**
 * Syllabus Service
 * 
 * Business logic for managing course syllabus
 */

const { Syllabus, Subject, Branch, User } = require('../models/postgres');
const storageService = require('./storageService');
const { AppError } = require('../utils/errorUtils');
const logger = require('../config/logger');
const { Op } = require('sequelize');

class SyllabusService {
  /**
   * Upload a new syllabus
   */
  async uploadSyllabus(userId, syllabusData, file) {
    try {
      if (!file) {
        throw new AppError('Syllabus file is required', 400);
      }

      // Upload file to storage
      const fileUrl = await storageService.uploadFile(file, 'syllabus');

      // Create syllabus record
      const syllabus = await Syllabus.create({
        ...syllabusData,
        file_url: fileUrl,
        uploader_id: userId
      });

      // Load relations
      await syllabus.reload({
        include: [
          { model: Subject, as: 'subject' },
          { model: Branch, as: 'branch' },
          { model: User, as: 'uploader', attributes: ['id', 'full_name'] }
        ]
      });

      logger.info(`Syllabus uploaded by user ${userId}`);

      return syllabus;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error uploading syllabus:', error);
      throw new AppError('Failed to upload syllabus', 500);
    }
  }

  /**
   * Get syllabus with filters
   */
  async getSyllabus(filters = {}) {
    try {
      const {
        subject_id,
        branch_id,
        semester,
        batch,
        search,
        page = 1,
        limit = 20
      } = filters;

      const where = {};

      if (subject_id) where.subject_id = subject_id;
      if (branch_id) where.branch_id = branch_id;
      if (semester) where.semester = semester;
      if (batch) where.batch = batch;
      if (search) {
        where[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const offset = (page - 1) * limit;
      const { count, rows } = await Syllabus.findAndCountAll({
        where,
        limit,
        offset,
        order: [['batch', 'DESC'], ['semester', 'ASC']],
        include: [
          { model: Subject, as: 'subject' },
          { model: Branch, as: 'branch' },
          { model: User, as: 'uploader', attributes: ['id', 'full_name'] }
        ]
      });

      return {
        syllabus: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting syllabus:', error);
      throw new AppError('Failed to fetch syllabus', 500);
    }
  }

  /**
   * Get syllabus by ID
   */
  async getSyllabusById(syllabusId) {
    try {
      const syllabus = await Syllabus.findByPk(syllabusId, {
        include: [
          { model: Subject, as: 'subject' },
          { model: Branch, as: 'branch' },
          { model: User, as: 'uploader', attributes: ['id', 'full_name'] }
        ]
      });

      if (!syllabus) {
        throw new AppError('Syllabus not found', 404);
      }

      return syllabus;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error getting syllabus:', error);
      throw new AppError('Failed to fetch syllabus', 500);
    }
  }

  /**
   * Update syllabus
   */
  async updateSyllabus(syllabusId, userId, updateData, newFile) {
    try {
      const syllabus = await Syllabus.findByPk(syllabusId);

      if (!syllabus) {
        throw new AppError('Syllabus not found', 404);
      }

      // Only uploader can update
      if (syllabus.uploader_id !== userId) {
        throw new AppError('You can only update your own syllabus', 403);
      }

      // Upload new file if provided
      if (newFile) {
        // Delete old file
        await storageService.deleteFile(syllabus.file_url);
        
        // Upload new file
        updateData.file_url = await storageService.uploadFile(newFile, 'syllabus');
      }

      await syllabus.update(updateData);

      await syllabus.reload({
        include: [
          { model: Subject, as: 'subject' },
          { model: Branch, as: 'branch' },
          { model: User, as: 'uploader', attributes: ['id', 'full_name'] }
        ]
      });

      logger.info(`Syllabus ${syllabusId} updated by user ${userId}`);

      return syllabus;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error updating syllabus:', error);
      throw new AppError('Failed to update syllabus', 500);
    }
  }

  /**
   * Delete syllabus
   */
  async deleteSyllabus(syllabusId, userId) {
    try {
      const syllabus = await Syllabus.findByPk(syllabusId);

      if (!syllabus) {
        throw new AppError('Syllabus not found', 404);
      }

      // Only uploader can delete
      if (syllabus.uploader_id !== userId) {
        throw new AppError('You can only delete your own syllabus', 403);
      }

      // Delete file from storage
      await storageService.deleteFile(syllabus.file_url);

      // Delete record
      await syllabus.destroy();

      logger.info(`Syllabus ${syllabusId} deleted by user ${userId}`);

      return { message: 'Syllabus deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error deleting syllabus:', error);
      throw new AppError('Failed to delete syllabus', 500);
    }
  }

  /**
   * Get user's uploaded syllabus
   */
  async getUserSyllabus(userId, page = 1, limit = 20) {
    try {
      const offset = (page - 1) * limit;
      const { count, rows } = await Syllabus.findAndCountAll({
        where: { uploader_id: userId },
        limit,
        offset,
        order: [['created_at', 'DESC']],
        include: [
          { model: Subject, as: 'subject' },
          { model: Branch, as: 'branch' }
        ]
      });

      return {
        syllabus: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting user syllabus:', error);
      throw new AppError('Failed to fetch user syllabus', 500);
    }
  }
}

module.exports = new SyllabusService();
