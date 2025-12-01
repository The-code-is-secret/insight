/**
 * Notification Handlers
 * 
 * WebSocket handlers for real-time notifications.
 */

const NotificationQueue = require('../models/mongodb/NotificationQueue');

module.exports = (io, socket) => {
  /**
   * Subscribe to notifications
   */
  socket.on('notifications:subscribe', () => {
    socket.join(`notifications:${socket.userId}`);
    console.log(`User ${socket.userId} subscribed to notifications`);

    socket.emit('notifications:subscribed');
  });

  /**
   * Unsubscribe from notifications
   */
  socket.on('notifications:unsubscribe', () => {
    socket.leave(`notifications:${socket.userId}`);
    console.log(`User ${socket.userId} unsubscribed from notifications`);

    socket.emit('notifications:unsubscribed');
  });

  /**
   * Get unread count
   */
  socket.on('notifications:count', async () => {
    try {
      const count = await NotificationQueue.getUnreadCount(socket.userId);

      socket.emit('notifications:count', { count });

    } catch (error) {
      console.error('Notification count error:', error);
    }
  });

  /**
   * Mark notification as read
   */
  socket.on('notifications:read', async (data) => {
    try {
      const { notificationId } = data;

      await NotificationQueue.markAsRead(notificationId, socket.userId);

      socket.emit('notifications:marked_read', { notificationId });

      // Update count
      const count = await NotificationQueue.getUnreadCount(socket.userId);
      socket.emit('notifications:count', { count });

    } catch (error) {
      console.error('Mark notification read error:', error);
    }
  });

  /**
   * Mark all notifications as read
   */
  socket.on('notifications:read_all', async () => {
    try {
      await NotificationQueue.markAllAsRead(socket.userId);

      socket.emit('notifications:all_read');
      socket.emit('notifications:count', { count: 0 });

    } catch (error) {
      console.error('Mark all notifications read error:', error);
    }
  });

  /**
   * Get recent notifications
   */
  socket.on('notifications:fetch', async (data) => {
    try {
      const { limit = 20 } = data;

      const notifications = await NotificationQueue.getUserNotifications(socket.userId, {
        limit
      });

      socket.emit('notifications:list', notifications);

    } catch (error) {
      console.error('Fetch notifications error:', error);
    }
  });
};

/**
 * Send notification to user (called from services)
 */
async function sendNotificationToUser(userId, notification) {
  const io = require('./index').getIO();
  
  io.to(`notifications:${userId}`).emit('notification:new', notification);
  
  // Update unread count
  const count = await NotificationQueue.getUnreadCount(userId);
  io.to(`notifications:${userId}`).emit('notifications:count', { count });
}

module.exports.sendNotificationToUser = sendNotificationToUser;
