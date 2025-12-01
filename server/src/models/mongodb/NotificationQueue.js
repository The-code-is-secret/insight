/**
 * Notification Queue Model
 * 
 * Manages notification delivery queue for email, push, and in-app notifications.
 * Uses MongoDB for high-throughput message queuing with retry logic.
 */

const mongoose = require('mongoose');

const notificationQueueSchema = new mongoose.Schema({
  // Recipient information
  recipient_id: {
    type: String, // UUID from PostgreSQL User
    required: true,
    index: true
  },
  
  recipient_email: {
    type: String,
    sparse: true // For email notifications
  },
  
  recipient_device_tokens: [{
    type: String // For push notifications
  }],
  
  // Notification details
  notification_type: {
    type: String,
    required: true,
    enum: [
      'EMAIL', 'PUSH', 'IN_APP', 'SMS'
    ],
    index: true
  },
  
  category: {
    type: String,
    required: true,
    enum: [
      'ACCOUNT', 'SECURITY',
      'CONTENT_APPROVED', 'CONTENT_REJECTED',
      'NEW_COMMENT', 'NEW_REPLY', 'MENTION',
      'NEW_FOLLOWER', 'NEW_LIKE',
      'MARKETPLACE_INTEREST', 'MARKETPLACE_SOLD',
      'EVENT_REMINDER', 'EVENT_UPDATE',
      'STUDY_GROUP_INVITE', 'STUDY_GROUP_REQUEST',
      'OPPORTUNITY_MATCH',
      'LOST_FOUND_MATCH',
      'REVIEW_RESPONSE',
      'SYSTEM_ANNOUNCEMENT',
      'ADMIN_ALERT'
    ],
    index: true
  },
  
  // Message content
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  
  body: {
    type: String,
    required: true,
    maxlength: 1000
  },
  
  html_body: {
    type: String // For email notifications
  },
  
  // Related resource
  related_resource: {
    type: {
      type: String,
      enum: [
        'NOTE', 'PYQ', 'SYLLABUS', 'BOOK',
        'MARKETPLACE_LISTING', 'FEED_POST', 'BLOG',
        'COMMENT', 'REVIEW', 'PROFESSOR',
        'STUDY_GROUP', 'EVENT', 'OPPORTUNITY',
        'LOST_FOUND', 'USER'
      ]
    },
    id: String,
    url: String // Deep link or web URL
  },
  
  // Action buttons (for rich notifications)
  actions: [{
    label: {
      type: String,
      required: true
    },
    url: String,
    action_type: {
      type: String,
      enum: ['VIEW', 'APPROVE', 'REJECT', 'REPLY', 'CUSTOM']
    }
  }],
  
  // Delivery configuration
  priority: {
    type: String,
    enum: ['LOW', 'NORMAL', 'HIGH', 'URGENT'],
    default: 'NORMAL',
    index: true
  },
  
  scheduled_for: {
    type: Date,
    default: Date.now,
    index: true
  },
  
  expires_at: {
    type: Date,
    default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
  },
  
  // Delivery status
  status: {
    type: String,
    required: true,
    enum: ['PENDING', 'PROCESSING', 'SENT', 'FAILED', 'CANCELLED', 'EXPIRED'],
    default: 'PENDING',
    index: true
  },
  
  attempts: {
    type: Number,
    default: 0
  },
  
  max_attempts: {
    type: Number,
    default: 3
  },
  
  last_attempt_at: {
    type: Date
  },
  
  sent_at: {
    type: Date
  },
  
  // Error tracking
  error: {
    code: String,
    message: String,
    stack: String
  },
  
  // Delivery tracking
  delivery_info: {
    provider: String, // Email provider, push service, etc.
    message_id: String, // External message ID
    response: mongoose.Schema.Types.Mixed
  },
  
  // User interaction tracking
  read_at: {
    type: Date
  },
  
  clicked_at: {
    type: Date
  },
  
  action_taken: {
    action: String,
    taken_at: Date
  },
  
  // Batching information
  batch_id: {
    type: String,
    index: true
  },
  
  // Metadata
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true,
  collection: 'notification_queue'
});

// Compound indexes for queue processing
notificationQueueSchema.index({ status: 1, scheduled_for: 1, priority: -1 });
notificationQueueSchema.index({ recipient_id: 1, status: 1, createdAt: -1 });
notificationQueueSchema.index({ notification_type: 1, status: 1 });
notificationQueueSchema.index({ batch_id: 1, status: 1 });

// TTL index to auto-delete expired/old notifications
notificationQueueSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

// Pre-save middleware
notificationQueueSchema.pre('save', function(next) {
  // Mark as expired if past expiration date
  if (this.expires_at && this.expires_at < new Date() && this.status === 'PENDING') {
    this.status = 'EXPIRED';
  }
  next();
});

// Static methods
notificationQueueSchema.statics = {
  /**
   * Enqueue a notification
   */
  async enqueue(notificationData) {
    try {
      return await this.create(notificationData);
    } catch (error) {
      console.error('Failed to enqueue notification:', error);
      throw error;
    }
  },
  
  /**
   * Enqueue multiple notifications (batch)
   */
  async enqueueBatch(notifications, batchId = null) {
    const batch = batchId || new mongoose.Types.ObjectId().toString();
    
    const notificationsWithBatch = notifications.map(n => ({
      ...n,
      batch_id: batch
    }));
    
    return await this.insertMany(notificationsWithBatch);
  },
  
  /**
   * Get next notifications to process
   */
  async getNextBatch(type = null, limit = 10) {
    const query = {
      status: 'PENDING',
      scheduled_for: { $lte: new Date() },
      expires_at: { $gt: new Date() },
      attempts: { $lt: this.schema.path('max_attempts').defaultValue }
    };
    
    if (type) {
      query.notification_type = type;
    }
    
    return await this.find(query)
      .sort({ priority: -1, scheduled_for: 1 })
      .limit(limit);
  },
  
  /**
   * Mark notification as processing
   */
  async markAsProcessing(notificationId) {
    return await this.findByIdAndUpdate(
      notificationId,
      {
        status: 'PROCESSING',
        last_attempt_at: new Date(),
        $inc: { attempts: 1 }
      },
      { new: true }
    );
  },
  
  /**
   * Mark notification as sent
   */
  async markAsSent(notificationId, deliveryInfo = {}) {
    return await this.findByIdAndUpdate(
      notificationId,
      {
        status: 'SENT',
        sent_at: new Date(),
        delivery_info: deliveryInfo
      },
      { new: true }
    );
  },
  
  /**
   * Mark notification as failed
   */
  async markAsFailed(notificationId, error) {
    const notification = await this.findById(notificationId);
    
    const update = {
      last_attempt_at: new Date(),
      error: {
        code: error.code || 'UNKNOWN',
        message: error.message,
        stack: error.stack
      }
    };
    
    // Mark as failed if max attempts reached
    if (notification.attempts >= notification.max_attempts) {
      update.status = 'FAILED';
    } else {
      update.status = 'PENDING'; // Retry
    }
    
    return await this.findByIdAndUpdate(notificationId, update, { new: true });
  },
  
  /**
   * Get user notifications (in-app)
   */
  async getUserNotifications(userId, options = {}) {
    const query = {
      recipient_id: userId,
      notification_type: 'IN_APP',
      status: 'SENT'
    };
    
    if (options.unreadOnly) {
      query.read_at = null;
    }
    
    return await this.find(query)
      .sort({ createdAt: -1 })
      .limit(options.limit || 50)
      .lean();
  },
  
  /**
   * Mark notification as read
   */
  async markAsRead(notificationId, userId) {
    return await this.findOneAndUpdate(
      {
        _id: notificationId,
        recipient_id: userId,
        read_at: null
      },
      {
        read_at: new Date()
      },
      { new: true }
    );
  },
  
  /**
   * Mark all user notifications as read
   */
  async markAllAsRead(userId) {
    return await this.updateMany(
      {
        recipient_id: userId,
        notification_type: 'IN_APP',
        read_at: null
      },
      {
        read_at: new Date()
      }
    );
  },
  
  /**
   * Get unread count
   */
  async getUnreadCount(userId) {
    return await this.countDocuments({
      recipient_id: userId,
      notification_type: 'IN_APP',
      status: 'SENT',
      read_at: null
    });
  },
  
  /**
   * Cancel pending notification
   */
  async cancelNotification(notificationId) {
    return await this.findOneAndUpdate(
      {
        _id: notificationId,
        status: { $in: ['PENDING', 'PROCESSING'] }
      },
      {
        status: 'CANCELLED'
      },
      { new: true }
    );
  },
  
  /**
   * Get delivery statistics
   */
  async getDeliveryStats(startDate, endDate) {
    return await this.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(startDate),
            $lte: new Date(endDate)
          }
        }
      },
      {
        $group: {
          _id: {
            type: '$notification_type',
            status: '$status'
          },
          count: { $sum: 1 },
          avg_attempts: { $avg: '$attempts' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);
  }
};

// Instance methods
notificationQueueSchema.methods = {
  /**
   * Check if notification can be retried
   */
  canRetry() {
    return this.status === 'PENDING' && 
           this.attempts < this.max_attempts &&
           this.expires_at > new Date();
  },
  
  /**
   * Check if notification is expired
   */
  isExpired() {
    return this.expires_at <= new Date();
  },
  
  /**
   * Get formatted notification for client
   */
  toClientFormat() {
    return {
      id: this._id,
      title: this.title,
      body: this.body,
      category: this.category,
      related_resource: this.related_resource,
      actions: this.actions,
      read: !!this.read_at,
      created_at: this.createdAt
    };
  }
};

module.exports = mongoose.model('NotificationQueue', notificationQueueSchema);
