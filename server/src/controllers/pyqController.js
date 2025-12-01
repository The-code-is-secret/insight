/**
 * PYQ Controller
 * 
 * Handles Previous Year Questions operations including upload,
 * approval, download, and management.
 */

const pyqService = require('../services/pyqService');
const { validationResult } = require('express-validator');

class PyqController {
  /**
   * Upload a new PYQ
   * @route POST /api/pyqs
   * @access Private
   */
  async uploadPyq(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const pyqData = req.body;
      const file = req.file;

      if (!file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }

      const pyq = await pyqService.createPyq(userId, pyqData, file);

      res.status(201).json({
        success: true,
        message: 'PYQ uploaded successfully and pending approval',
        data: pyq
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all PYQs with filters
   * @route GET /api/pyqs
   * @access Public
   */
  async getPyqs(req, res, next) {
    try {
      const {
        subject,
        branch,
        year,
        exam_type,
        semester,
        search,
        sort = 'recent',
        page = 1,
        limit = 20
      } = req.query;

      const pyqs = await pyqService.getPyqs({
        subject,
        branch,
        year,
        exam_type,
        semester,
        search,
        sort,
        page: parseInt(page),
        limit: parseInt(limit)
      });

      res.json({
        success: true,
        data: pyqs
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get PYQ by ID
   * @route GET /api/pyqs/:id
   * @access Public
   */
  async getPyqById(req, res, next) {
    try {
      const { id } = req.params;
      const pyq = await pyqService.getPyqById(id);

      res.json({
        success: true,
        data: pyq
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Download PYQ
   * @route GET /api/pyqs/:id/download
   * @access Public
   */
  async downloadPyq(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      const fileData = await pyqService.downloadPyq(id, userId);

      res.download(fileData.path, fileData.filename);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update PYQ
   * @route PUT /api/pyqs/:id
   * @access Private (Owner only)
   */
  async updatePyq(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;

      const pyq = await pyqService.updatePyq(id, userId, updates);

      res.json({
        success: true,
        message: 'PYQ updated successfully',
        data: pyq
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete PYQ
   * @route DELETE /api/pyqs/:id
   * @access Private (Owner or Admin)
   */
  async deletePyq(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await pyqService.deletePyq(id, userId, userRole);

      res.json({
        success: true,
        message: 'PYQ deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Upvote PYQ
   * @route POST /api/pyqs/:id/upvote
   * @access Private
   */
  async upvotePyq(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const result = await pyqService.upvotePyq(id, userId);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Report PYQ
   * @route POST /api/pyqs/:id/report
   * @access Private
   */
  async reportPyq(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { reason, description } = req.body;

      await pyqService.reportPyq(id, userId, { reason, description });

      res.json({
        success: true,
        message: 'PYQ reported successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get pending PYQs for approval
   * @route GET /api/pyqs/pending
   * @access Private (Admin/Moderator)
   */
  async getPendingPyqs(req, res, next) {
    try {
      const { page = 1, limit = 20 } = req.query;

      const pyqs = await pyqService.getPendingPyqs({
        page: parseInt(page),
        limit: parseInt(limit)
      });

      res.json({
        success: true,
        data: pyqs
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Approve PYQ
   * @route POST /api/pyqs/:id/approve
   * @access Private (Admin/Moderator)
   */
  async approvePyq(req, res, next) {
    try {
      const { id } = req.params;
      const adminId = req.user.id;

      const pyq = await pyqService.approvePyq(id, adminId);

      res.json({
        success: true,
        message: 'PYQ approved successfully',
        data: pyq
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Reject PYQ
   * @route POST /api/pyqs/:id/reject
   * @access Private (Admin/Moderator)
   */
  async rejectPyq(req, res, next) {
    try {
      const { id } = req.params;
      const adminId = req.user.id;
      const { reason } = req.body;

      if (!reason) {
        return res.status(400).json({
          success: false,
          message: 'Rejection reason is required'
        });
      }

      const pyq = await pyqService.rejectPyq(id, adminId, reason);

      res.json({
        success: true,
        message: 'PYQ rejected successfully',
        data: pyq
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get available years for a subject
   * @route GET /api/pyqs/years/:subjectId
   * @access Public
   */
  async getAvailableYears(req, res, next) {
    try {
      const { subjectId } = req.params;
      
      const years = await pyqService.getAvailableYears(subjectId);

      res.json({
        success: true,
        data: years
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get PYQ statistics
   * @route GET /api/pyqs/stats
   * @access Public
   */
  async getPyqStats(req, res, next) {
    try {
      const { branch, semester } = req.query;

      const stats = await pyqService.getPyqStats({ branch, semester });

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PyqController();
