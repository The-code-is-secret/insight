/**
 * Notes Controller
 * 
 * Handles academic notes operations including upload, approval,
 * download, and management.
 */

const notesService = require('../services/notesService');
const { validationResult } = require('express-validator');

class NotesController {
  /**
   * Upload a new note
   * @route POST /api/notes
   * @access Private
   */
  async uploadNote(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const noteData = req.body;
      const file = req.file;

      if (!file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }

      const note = await notesService.createNote(userId, noteData, file);

      res.status(201).json({
        success: true,
        message: 'Note uploaded successfully and pending approval',
        data: note
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all notes with filters
   * @route GET /api/notes
   * @access Public
   */
  async getNotes(req, res, next) {
    try {
      const {
        subject,
        branch,
        semester,
        type,
        search,
        sort = 'recent',
        page = 1,
        limit = 20
      } = req.query;

      const notes = await notesService.getNotes({
        subject,
        branch,
        semester,
        type,
        search,
        sort,
        page: parseInt(page),
        limit: parseInt(limit),
        status: 'approved' // Only approved notes for public access
      });

      res.json({
        success: true,
        data: notes
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get note by ID
   * @route GET /api/notes/:id
   * @access Public
   */
  async getNoteById(req, res, next) {
    try {
      const { id } = req.params;
      const note = await notesService.getNoteById(id);

      res.json({
        success: true,
        data: note
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Download note
   * @route GET /api/notes/:id/download
   * @access Public
   */
  async downloadNote(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user?.id; // Optional user tracking

      const fileData = await notesService.downloadNote(id, userId);

      res.download(fileData.path, fileData.filename);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update note
   * @route PUT /api/notes/:id
   * @access Private (Owner only)
   */
  async updateNote(req, res, next) {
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

      const note = await notesService.updateNote(id, userId, updates);

      res.json({
        success: true,
        message: 'Note updated successfully',
        data: note
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete note
   * @route DELETE /api/notes/:id
   * @access Private (Owner or Admin)
   */
  async deleteNote(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await notesService.deleteNote(id, userId, userRole);

      res.json({
        success: true,
        message: 'Note deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Upvote/downvote note
   * @route POST /api/notes/:id/vote
   * @access Private
   */
  async voteNote(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { vote_type } = req.body; // 'upvote' or 'downvote' or 'remove'

      const result = await notesService.voteNote(id, userId, vote_type);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Report note
   * @route POST /api/notes/:id/report
   * @access Private
   */
  async reportNote(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { reason, description } = req.body;

      await notesService.reportNote(id, userId, { reason, description });

      res.json({
        success: true,
        message: 'Note reported successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get pending notes for approval
   * @route GET /api/notes/pending
   * @access Private (Admin/Moderator)
   */
  async getPendingNotes(req, res, next) {
    try {
      const { page = 1, limit = 20 } = req.query;

      const notes = await notesService.getPendingNotes({
        page: parseInt(page),
        limit: parseInt(limit)
      });

      res.json({
        success: true,
        data: notes
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Approve note
   * @route POST /api/notes/:id/approve
   * @access Private (Admin/Moderator)
   */
  async approveNote(req, res, next) {
    try {
      const { id } = req.params;
      const adminId = req.user.id;
      const { feedback } = req.body;

      const note = await notesService.approveNote(id, adminId, feedback);

      res.json({
        success: true,
        message: 'Note approved successfully',
        data: note
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Reject note
   * @route POST /api/notes/:id/reject
   * @access Private (Admin/Moderator)
   */
  async rejectNote(req, res, next) {
    try {
      const { id } = req.params;
      const adminId = req.user.id;
      const { reason, feedback } = req.body;

      if (!reason) {
        return res.status(400).json({
          success: false,
          message: 'Rejection reason is required'
        });
      }

      const note = await notesService.rejectNote(id, adminId, { reason, feedback });

      res.json({
        success: true,
        message: 'Note rejected successfully',
        data: note
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user's uploaded notes
   * @route GET /api/notes/my-uploads
   * @access Private
   */
  async getMyUploads(req, res, next) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20, status } = req.query;

      const notes = await notesService.getUserNotes(userId, {
        page: parseInt(page),
        limit: parseInt(limit),
        status
      });

      res.json({
        success: true,
        data: notes
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get popular notes
   * @route GET /api/notes/popular
   * @access Public
   */
  async getPopularNotes(req, res, next) {
    try {
      const { period = 'week', limit = 10 } = req.query;

      const notes = await notesService.getPopularNotes({
        period,
        limit: parseInt(limit)
      });

      res.json({
        success: true,
        data: notes
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get note statistics
   * @route GET /api/notes/stats
   * @access Public
   */
  async getNoteStats(req, res, next) {
    try {
      const { branch, semester } = req.query;

      const stats = await notesService.getNoteStats({ branch, semester });

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new NotesController();
