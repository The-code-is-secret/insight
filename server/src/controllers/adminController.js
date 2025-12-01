/**
 * Admin Controller
 * 
 * Handles administrative operations including user management,
 * content moderation, and system analytics.
 */

const adminService = require('../services/adminService');
const { validationResult } = require('express-validator');

class AdminController {
  /**
   * Get dashboard statistics
   * @route GET /api/admin/dashboard
   * @access Private (Admin only)
   */
  async getDashboardStats(req, res, next) {
    try {
      const stats = await adminService.getDashboardStats();
      res.json({ success: true, data: stats });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all users
   * @route GET /api/admin/users
   * @access Private (Admin only)
   */
  async getAllUsers(req, res, next) {
    try {
      const { role, status, branch, search, page = 1, limit = 50 } = req.query;

      const users = await adminService.getAllUsers({
        role, status, branch, search,
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: users });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user role
   * @route PUT /api/admin/users/:id/role
   * @access Private (Admin only)
   */
  async updateUserRole(req, res, next) {
    try {
      const { id } = req.params;
      const { role } = req.body;
      const adminId = req.user.id;

      const user = await adminService.updateUserRole(id, role, adminId);

      res.json({ success: true, message: 'User role updated successfully', data: user });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Ban/unban user
   * @route POST /api/admin/users/:id/ban
   * @access Private (Admin only)
   */
  async toggleUserBan(req, res, next) {
    try {
      const { id } = req.params;
      const { reason, duration } = req.body;
      const adminId = req.user.id;

      const result = await adminService.toggleUserBan(id, adminId, { reason, duration });

      res.json({ success: true, message: result.message, data: result.user });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get pending approvals
   * @route GET /api/admin/pending-approvals
   * @access Private (Admin/Moderator)
   */
  async getPendingApprovals(req, res, next) {
    try {
      const { type, page = 1, limit = 50 } = req.query;

      const approvals = await adminService.getPendingApprovals({
        type, page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: approvals });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Bulk approve content
   * @route POST /api/admin/bulk-approve
   * @access Private (Admin/Moderator)
   */
  async bulkApprove(req, res, next) {
    try {
      const { content_type, ids } = req.body;
      const adminId = req.user.id;

      const result = await adminService.bulkApprove(content_type, ids, adminId);

      res.json({ success: true, message: `${result.approved} items approved successfully`, data: result });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get reported content
   * @route GET /api/admin/reports
   * @access Private (Admin/Moderator)
   */
  async getReportedContent(req, res, next) {
    try {
      const { type, status = 'pending', page = 1, limit = 50 } = req.query;

      const reports = await adminService.getReportedContent({
        type, status, page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: reports });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Handle report
   * @route POST /api/admin/reports/:id/action
   * @access Private (Admin/Moderator)
   */
  async handleReport(req, res, next) {
    try {
      const { id } = req.params;
      const { action, notes } = req.body; // action: 'approve', 'remove', 'dismiss'
      const adminId = req.user.id;

      const result = await adminService.handleReport(id, action, adminId, notes);

      res.json({ success: true, message: `Report ${action}d successfully`, data: result });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get system analytics
   * @route GET /api/admin/analytics
   * @access Private (Admin only)
   */
  async getAnalytics(req, res, next) {
    try {
      const { start_date, end_date, metric } = req.query;

      const analytics = await adminService.getAnalytics({
        start_date, end_date, metric
      });

      res.json({ success: true, data: analytics });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get activity logs
   * @route GET /api/admin/activity-logs
   * @access Private (Admin only)
   */
  async getActivityLogs(req, res, next) {
    try {
      const { user_id, action_type, resource_type, page = 1, limit = 100 } = req.query;

      const logs = await adminService.getActivityLogs({
        user_id, action_type, resource_type,
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: logs });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create announcement
   * @route POST /api/admin/announcements
   * @access Private (Admin only)
   */
  async createAnnouncement(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const adminId = req.user.id;
      const announcementData = req.body;

      const announcement = await adminService.createAnnouncement(adminId, announcementData);

      res.status(201).json({ success: true, message: 'Announcement created successfully', data: announcement });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update system settings
   * @route PUT /api/admin/settings
   * @access Private (Admin only)
   */
  async updateSettings(req, res, next) {
    try {
      const adminId = req.user.id;
      const settings = req.body;

      const updated = await adminService.updateSystemSettings(adminId, settings);

      res.json({ success: true, message: 'Settings updated successfully', data: updated });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Export data
   * @route GET /api/admin/export
   * @access Private (Admin only)
   */
  async exportData(req, res, next) {
    try {
      const { type, format = 'csv', filters } = req.query;

      const fileData = await adminService.exportData({
        type, format, filters: filters ? JSON.parse(filters) : {}
      });

      res.download(fileData.path, fileData.filename);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get system health
   * @route GET /api/admin/system-health
   * @access Private (Admin only)
   */
  async getSystemHealth(req, res, next) {
    try {
      const health = await adminService.getSystemHealth();
      res.json({ success: true, data: health });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Clear cache
   * @route POST /api/admin/clear-cache
   * @access Private (Admin only)
   */
  async clearCache(req, res, next) {
    try {
      const { pattern } = req.body;

      await adminService.clearCache(pattern);

      res.json({ success: true, message: 'Cache cleared successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AdminController();
