/**
 * Collaboration Controller
 * 
 * Handles study groups and collaborative features.
 */

const collaborationService = require('../services/collaborationService');
const { validationResult } = require('express-validator');

class CollaborationController {
  /**
   * Create study group
   * @route POST /api/collaboration/study-groups
   * @access Private
   */
  async createStudyGroup(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const userId = req.user.id;
      const groupData = req.body;

      const group = await collaborationService.createStudyGroup(userId, groupData);
      res.status(201).json({ success: true, message: 'Study group created successfully', data: group });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all study groups
   * @route GET /api/collaboration/study-groups
   * @access Public
   */
  async getStudyGroups(req, res, next) {
    try {
      const { subject, group_type, privacy, search, page = 1, limit = 20 } = req.query;

      const groups = await collaborationService.getStudyGroups({
        subject, group_type, privacy, search,
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: groups });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get study group by ID
   * @route GET /api/collaboration/study-groups/:id
   * @access Public
   */
  async getStudyGroupById(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      const group = await collaborationService.getStudyGroupById(id, userId);
      res.json({ success: true, data: group });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update study group
   * @route PUT /api/collaboration/study-groups/:id
   * @access Private (Creator only)
   */
  async updateStudyGroup(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;

      const group = await collaborationService.updateStudyGroup(id, userId, updates);
      res.json({ success: true, message: 'Study group updated successfully', data: group });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete study group
   * @route DELETE /api/collaboration/study-groups/:id
   * @access Private (Creator or Admin)
   */
  async deleteStudyGroup(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await collaborationService.deleteStudyGroup(id, userId, userRole);
      res.json({ success: true, message: 'Study group deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Join study group
   * @route POST /api/collaboration/study-groups/:id/join
   * @access Private
   */
  async joinStudyGroup(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const result = await collaborationService.joinStudyGroup(id, userId);
      res.json({ success: true, message: result.message, data: result.group });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Leave study group
   * @route POST /api/collaboration/study-groups/:id/leave
   * @access Private
   */
  async leaveStudyGroup(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      await collaborationService.leaveStudyGroup(id, userId);
      res.json({ success: true, message: 'Left study group successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Handle join request
   * @route POST /api/collaboration/study-groups/:id/requests/:requestId
   * @access Private (Creator only)
   */
  async handleJoinRequest(req, res, next) {
    try {
      const { id, requestId } = req.params;
      const userId = req.user.id;
      const { action } = req.body; // 'approve' or 'reject'

      const result = await collaborationService.handleJoinRequest(id, userId, requestId, action);
      res.json({ success: true, message: result.message });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Remove member
   * @route DELETE /api/collaboration/study-groups/:id/members/:memberId
   * @access Private (Creator only)
   */
  async removeMember(req, res, next) {
    try {
      const { id, memberId } = req.params;
      const userId = req.user.id;

      await collaborationService.removeMember(id, userId, memberId);
      res.json({ success: true, message: 'Member removed successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user's study groups
   * @route GET /api/collaboration/my-groups
   * @access Private
   */
  async getMyStudyGroups(req, res, next) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20 } = req.query;

      const groups = await collaborationService.getUserStudyGroups(userId, {
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: groups });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CollaborationController();
