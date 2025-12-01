/**
 * Audit Log Model
 * 
 * Tracks all significant user actions and system events for security,
 * compliance, and debugging purposes. Stored in MongoDB for scalability
 * and flexible querying of historical data.
 */

const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  // User who performed the action
  user_id: {
    type: String, // UUID from PostgreSQL User
    required: true,
    index: true
  },
  
  // Action details
  action_type: {
    type: String,
    required: true,
    enum: [
      'CREATE', 'READ', 'UPDATE', 'DELETE',
      'LOGIN', 'LOGOUT', 'LOGIN_FAILED',
      'PASSWORD_CHANGE', 'PASSWORD_RESET',
      'PROFILE_UPDATE', 'PERMISSION_CHANGE',
      'FILE_UPLOAD', 'FILE_DELETE', 'FILE_DOWNLOAD',
      'APPROVAL', 'REJECTION',
      'REPORT', 'BAN', 'UNBAN',
      'EXPORT', 'IMPORT',
      'SYSTEM_CONFIG_CHANGE'
    ],
    index: true
  },
  
  // Resource being acted upon
  resource_type: {
    type: String,
    required: true,
    enum: [
      'USER', 'NOTE', 'PYQ', 'SYLLABUS', 'BOOK',
      'MARKETPLACE_LISTING', 'FEED_POST', 'BLOG',
      'COMMENT', 'REVIEW', 'PROFESSOR',
      'STUDY_GROUP', 'EVENT', 'OPPORTUNITY',
      'LOST_FOUND', 'ADMIN_PANEL',
      'SYSTEM_SETTING'
    ],
    index: true
  },
  
  resource_id: {
    type: String, // UUID of the resource
    index: true
  },
  
  // Change details
  changes: {
    before: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    after: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    fields_changed: [{
      type: String
    }]
  },
  
  // Request metadata
  ip_address: {
    type: String,
    required: true
  },
  
  user_agent: {
    type: String,
    default: null
  },
  
  request_method: {
    type: String,
    enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
  },
  
  request_url: {
    type: String
  },
  
  // Result of the action
  status: {
    type: String,
    required: true,
    enum: ['SUCCESS', 'FAILURE', 'PARTIAL'],
    default: 'SUCCESS',
    index: true
  },
  
  error_message: {
    type: String,
    default: null
  },
  
  // Additional context
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  
  // Performance metrics
  response_time_ms: {
    type: Number,
    default: null
  },
  
  // Security flags
  is_suspicious: {
    type: Boolean,
    default: false,
    index: true
  },
  
  risk_level: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'LOW',
    index: true
  },
  
  // Session information
  session_id: {
    type: String,
    index: true
  }
}, {
  timestamps: true, // createdAt, updatedAt
  collection: 'audit_logs'
});

// Compound indexes for common queries
auditLogSchema.index({ user_id: 1, createdAt: -1 });
auditLogSchema.index({ resource_type: 1, resource_id: 1, createdAt: -1 });
auditLogSchema.index({ action_type: 1, status: 1, createdAt: -1 });
auditLogSchema.index({ is_suspicious: 1, risk_level: 1, createdAt: -1 });
auditLogSchema.index({ createdAt: -1 }); // For time-based queries

// TTL index to auto-delete old logs after 1 year (configurable)
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 31536000 });

// Static methods
auditLogSchema.statics = {
  /**
   * Log a user action
   */
  async logAction(data) {
    try {
      return await this.create(data);
    } catch (error) {
      console.error('Failed to create audit log:', error);
      // Don't throw error to prevent disrupting main application flow
      return null;
    }
  },
  
  /**
   * Get audit trail for a user
   */
  async getUserAuditTrail(userId, limit = 100) {
    return await this.find({ user_id: userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  },
  
  /**
   * Get audit trail for a resource
   */
  async getResourceAuditTrail(resourceType, resourceId, limit = 50) {
    return await this.find({
      resource_type: resourceType,
      resource_id: resourceId
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  },
  
  /**
   * Get suspicious activities
   */
  async getSuspiciousActivities(options = {}) {
    const query = { is_suspicious: true };
    
    if (options.riskLevel) {
      query.risk_level = options.riskLevel;
    }
    
    if (options.startDate) {
      query.createdAt = { $gte: new Date(options.startDate) };
    }
    
    return await this.find(query)
      .sort({ createdAt: -1 })
      .limit(options.limit || 100)
      .lean();
  },
  
  /**
   * Get failed login attempts
   */
  async getFailedLogins(userId, hours = 24) {
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    return await this.countDocuments({
      user_id: userId,
      action_type: 'LOGIN_FAILED',
      createdAt: { $gte: since }
    });
  },
  
  /**
   * Get activity statistics
   */
  async getActivityStats(startDate, endDate) {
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
            action_type: '$action_type',
            status: '$status'
          },
          count: { $sum: 1 },
          avg_response_time: { $avg: '$response_time_ms' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);
  }
};

// Instance methods
auditLogSchema.methods = {
  /**
   * Check if this log indicates a security risk
   */
  isSecurityRisk() {
    return this.is_suspicious || ['HIGH', 'CRITICAL'].includes(this.risk_level);
  },
  
  /**
   * Get formatted log message
   */
  getFormattedMessage() {
    return `[${this.action_type}] User ${this.user_id} ${this.action_type.toLowerCase()}d ${this.resource_type} ${this.resource_id || ''} - Status: ${this.status}`;
  }
};

module.exports = mongoose.model('AuditLog', auditLogSchema);
