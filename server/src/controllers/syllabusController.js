/**
 * Syllabus Controller
 * 
 * Handles syllabus operations including upload, management,
 * and access control.
 */

const syllabusService = require('../services/syllabusService');
const { validationResult } = require('express-validator');

class SyllabusController {
  /**
   * Upload syllabus
   * @route POST /api/syllabus
   * @access Private (Admin for official, Users for unofficial)
   */
  async uploadSyllabus(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const syllabusData = req.body;
      const file = req.file;

      if (!file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }

      const syllabus = await syllabusService.createSyllabus(userId, syllabusData, file);

      res.status(201).json({
        success: true,
        message: 'Syllabus uploaded successfully',
        data: syllabus
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all syllabi with filters
   * @route GET /api/syllabus
   * @access Public
   */
  async getSyllabi(req, res, next) {
    try {
      const {
        subject,
        branch,
        semester,
        academic_year,
        official_only,
        page = 1,
        limit = 20
      } = req.query;

      const syllabi = await syllabusService.getSyllabi({
        subject,
        branch,
        semester,
        academic_year,
        official_only: official_only === 'true',
        page: parseInt(page),
        limit: parseInt(limit)
      });

      res.json({
        success: true,
        data: syllabi
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get syllabus by ID
   * @route GET /api/syllabus/:id
   * @access Public
   */
  async getSyllabusById(req, res, next) {
    try {
      const { id } = req.params;
      const syllabus = await syllabusService.getSyllabusById(id);

      res.json({
        success: true,
        data: syllabus
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Download syllabus
   * @route GET /api/syllabus/:id/download
   * @access Public
   */
  async downloadSyllabus(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      const fileData = await syllabusService.downloadSyllabus(id, userId);

      res.download(fileData.path, fileData.filename);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update syllabus
   * @route PUT /api/syllabus/:id
   * @access Private (Owner or Admin)
   */
  async updateSyllabus(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;
      const updates = req.body;

      const syllabus = await syllabusService.updateSyllabus(id, userId, userRole, updates);

      res.json({
        success: true,
        message: 'Syllabus updated successfully',
        data: syllabus
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete syllabus
   * @route DELETE /api/syllabus/:id
   * @access Private (Owner or Admin)
   */
  async deleteSyllabus(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await syllabusService.deleteSyllabus(id, userId, userRole);

      res.json({
        success: true,
        message: 'Syllabus deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Search syllabus content
   * @route GET /api/syllabus/search
   * @access Public
   */
  async searchSyllabus(req, res, next) {
    try {
      const { q, subject, branch, page = 1, limit = 20 } = req.query;

      if (!q || q.trim().length < 3) {
        return res.status(400).json({
          success: false,
          message: 'Search query must be at least 3 characters'
        });
      }

      const results = await syllabusService.searchSyllabus({
        query: q,
        subject,
        branch,
        page: parseInt(page),
        limit: parseInt(limit)
      });

      res.json({
        success: true,
        data: results
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new SyllabusController();
