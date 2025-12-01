/**
 * Notification Controller
 * 
 * Handles user notifications and preferences.
 */

const notificationService = require('../services/notificationService');

class NotificationController {
  /**
   * Get user notifications
   * @route GET /api/notifications
   * @access Private
   */
  async getNotifications(req, res, next) {
    try {
      const userId = req.user.id;
      const { unread_only, category, page = 1, limit = 50 } = req.query;

      const notifications = await notificationService.getUserNotifications(userId, {
        unread_only: unread_only === 'true',
        category,
        page: parseInt(page),
        limit: parseInt(limit)
      });

      res.json({ success: true, data: notifications });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get unread count
   * @route GET /api/notifications/unread-count
   * @access Private
   */
  async getUnreadCount(req, res, next) {
    try {
      const userId = req.user.id;

      const count = await notificationService.getUnreadCount(userId);

      res.json({ success: true, data: { count } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Mark notification as read
   * @route PUT /api/notifications/:id/read
   * @access Private
   */
  async markAsRead(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      await notificationService.markAsRead(id, userId);

      res.json({ success: true, message: 'Notification marked as read' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Mark all notifications as read
   * @route PUT /api/notifications/read-all
   * @access Private
   */
  async markAllAsRead(req, res, next) {
    try {
      const userId = req.user.id;

      await notificationService.markAllAsRead(userId);

      res.json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete notification
   * @route DELETE /api/notifications/:id
   * @access Private
   */
  async deleteNotification(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      await notificationService.deleteNotification(id, userId);

      res.json({ success: true, message: 'Notification deleted' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Clear all notifications
   * @route DELETE /api/notifications/clear-all
   * @access Private
   */
  async clearAllNotifications(req, res, next) {
    try {
      const userId = req.user.id;

      await notificationService.clearAllNotifications(userId);

      res.json({ success: true, message: 'All notifications cleared' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get notification preferences
   * @route GET /api/notifications/preferences
   * @access Private
   */
  async getPreferences(req, res, next) {
    try {
      const userId = req.user.id;

      const preferences = await notificationService.getPreferences(userId);

      res.json({ success: true, data: preferences });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update notification preferences
   * @route PUT /api/notifications/preferences
   * @access Private
   */
  async updatePreferences(req, res, next) {
    try {
      const userId = req.user.id;
      const preferences = req.body;

      const updated = await notificationService.updatePreferences(userId, preferences);

      res.json({ success: true, message: 'Preferences updated successfully', data: updated });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Test notification (development only)
   * @route POST /api/notifications/test
   * @access Private (Admin only)
   */
  async sendTestNotification(req, res, next) {
    try {
      if (process.env.NODE_ENV === 'production') {
        return res.status(403).json({
          success: false,
          message: 'Not available in production'
        });
      }

      const userId = req.user.id;
      const { type, title, body } = req.body;

      await notificationService.sendTestNotification(userId, { type, title, body });

      res.json({ success: true, message: 'Test notification sent' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new NotificationController();
