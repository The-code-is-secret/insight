/**
 * Notification Service
 * 
 * Handles notification creation and delivery.
 */

const NotificationQueue = require('../models/mongodb/NotificationQueue');
const { User } = require('../models/postgres');

class NotificationService {
  /**
   * Send notification
   */
  async sendNotification(data) {
    const {
      recipient_id,
      notification_type = 'IN_APP',
      category,
      title,
      body,
      html_body,
      related_resource,
      actions,
      priority = 'NORMAL'
    } = data;

    // Get recipient details
    const user = await User.findByPk(recipient_id);
    
    if (!user) {
      throw new Error('Recipient not found');
    }

    // Create notification in queue
    const notification = await NotificationQueue.create({
      recipient_id,
      recipient_email: user.email,
      notification_type,
      category,
      title,
      body,
      html_body,
      related_resource,
      actions,
      priority,
      status: 'PENDING'
    });

    return notification;
  }

  /**
   * Send bulk notifications
   */
  async sendBulkNotifications(recipients, notificationData) {
    const notifications = recipients.map(recipientId => ({
      ...notificationData,
      recipient_id: recipientId
    }));

    const batchId = Date.now().toString();
    await NotificationQueue.enqueueBatch(notifications, batchId);

    return { batchId, count: notifications.length };
  }

  /**
   * Get user notifications
   */
  async getUserNotifications(userId, options = {}) {
    const { unread_only, category, page = 1, limit = 50 } = options;

    const query = {
      recipient_id: userId,
      notification_type: 'IN_APP',
      status: 'SENT'
    };

    if (unread_only) {
      query.read_at = null;
    }

    if (category) {
      query.category = category;
    }

    const notifications = await NotificationQueue.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const total = await NotificationQueue.countDocuments(query);

    return {
      notifications: notifications.map(n => ({
        id: n._id,
        title: n.title,
        body: n.body,
        category: n.category,
        related_resource: n.related_resource,
        actions: n.actions,
        read: !!n.read_at,
        created_at: n.createdAt
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get unread count
   */
  async getUnreadCount(userId) {
    return await NotificationQueue.getUnreadCount(userId);
  }

  /**
   * Mark as read
   */
  async markAsRead(notificationId, userId) {
    const notification = await NotificationQueue.markAsRead(notificationId, userId);
    
    if (!notification) {
      throw new Error('Notification not found');
    }

    return notification;
  }

  /**
   * Mark all as read
   */
  async markAllAsRead(userId) {
    await NotificationQueue.markAllAsRead(userId);
    return true;
  }

  /**
   * Delete notification
   */
  async deleteNotification(notificationId, userId) {
    const result = await NotificationQueue.deleteOne({
      _id: notificationId,
      recipient_id: userId
    });

    if (result.deletedCount === 0) {
      throw new Error('Notification not found');
    }

    return true;
  }

  /**
   * Clear all notifications
   */
  async clearAllNotifications(userId) {
    await NotificationQueue.deleteMany({
      recipient_id: userId,
      notification_type: 'IN_APP'
    });

    return true;
  }

  /**
   * Get notification preferences
   */
  async getPreferences(userId) {
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    return user.preferences?.notifications || {
      email: true,
      push: true,
      in_app: true,
      content_approved: true,
      content_rejected: true,
      new_comment: true,
      new_reply: true,
      mention: true,
      new_follower: true
    };
  }

  /**
   * Update notification preferences
   */
  async updatePreferences(userId, preferences) {
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    const currentPrefs = user.preferences || {};
    
    await user.update({
      preferences: {
        ...currentPrefs,
        notifications: {
          ...currentPrefs.notifications,
          ...preferences
        }
      }
    });

    return this.getPreferences(userId);
  }

  /**
   * Send test notification
   */
  async sendTestNotification(userId, data) {
    return await this.sendNotification({
      recipient_id: userId,
      notification_type: data.type || 'IN_APP',
      category: 'SYSTEM_ANNOUNCEMENT',
      title: data.title || 'Test Notification',
      body: data.body || 'This is a test notification',
      priority: 'NORMAL'
    });
  }
}

module.exports = new NotificationService();
