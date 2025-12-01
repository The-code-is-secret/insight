/**
 * Application Constants
 * 
 * Centralized configuration for all constant values used throughout the application.
 */

module.exports = {
  /**
   * User Roles
   */
  ROLES: {
    STUDENT: 'student',
    MODERATOR: 'moderator',
    ADMIN: 'admin'
  },

  /**
   * Approval Status
   */
  APPROVAL_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected'
  },

  /**
   * Content Status
   */
  CONTENT_STATUS: {
    ACTIVE: 'active',
    HIDDEN: 'hidden',
    REMOVED: 'removed',
    ARCHIVED: 'archived'
  },

  /**
   * Marketplace Listing Types
   */
  LISTING_TYPES: {
    SELL: 'sell',
    RENT: 'rent',
    WANTED: 'wanted'
  },

  /**
   * Marketplace Categories
   */
  MARKETPLACE_CATEGORIES: {
    BOOKS: 'books',
    ELECTRONICS: 'electronics',
    FURNITURE: 'furniture',
    STATIONERY: 'stationery',
    OTHERS: 'others'
  },

  /**
   * Item Conditions
   */
  ITEM_CONDITIONS: {
    NEW: 'new',
    LIKE_NEW: 'like_new',
    GOOD: 'good',
    FAIR: 'fair',
    POOR: 'poor'
  },

  /**
   * Transaction Status
   */
  TRANSACTION_STATUS: {
    INITIATED: 'initiated',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled'
  },

  /**
   * Exam Types
   */
  EXAM_TYPES: {
    ASSESSMENT1: 'assessment1',
    ASSESSMENT2: 'assessment2',
    ASSESSMENT3: 'assessment3',
    FINAL_EXAM: 'final_exam'
  },

  /**
   * Post Types
   */
  POST_TYPES: {
    REGULAR: 'regular',
    ANNOUNCEMENT: 'announcement',
    POLL: 'poll'
  },

  /**
   * Visibility Levels
   */
  VISIBILITY: {
    ALL: 'all',
    BRANCH: 'branch',
    BATCH: 'batch'
  },

  /**
   * Blog Categories
   */
  BLOG_CATEGORIES: {
    TECHNICAL: 'technical',
    EXPERIENCE: 'experience',
    CAREER: 'career',
    CAMPUS_LIFE: 'campus_life'
  },

  /**
   * Blog Status
   */
  BLOG_STATUS: {
    DRAFT: 'draft',
    PUBLISHED: 'published',
    ARCHIVED: 'archived'
  },

  /**
   * Vote Types
   */
  VOTE_TYPES: {
    UPVOTE: 'upvote',
    DOWNVOTE: 'downvote'
  },

  /**
   * Opportunity Types
   */
  OPPORTUNITY_TYPES: {
    INTERNSHIP: 'internship',
    WORKSHOP: 'workshop',
    COMPETITION: 'competition',
    SCHOLARSHIP: 'scholarship'
  },

  /**
   * Event Types
   */
  EVENT_TYPES: {
    TECHNICAL_FEST: 'technical_fest',
    WORKSHOP: 'workshop',
    CLUB_ACTIVITY: 'club_activity',
    SEMINAR: 'seminar'
  },

  /**
   * Event Response Types
   */
  EVENT_RESPONSES: {
    INTERESTED: 'interested',
    GOING: 'going'
  },

  /**
   * Lost/Found Item Types
   */
  ITEM_TYPES: {
    LOST: 'lost',
    FOUND: 'found'
  },

  /**
   * Urgency Levels
   */
  URGENCY_LEVELS: {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high'
  },

  /**
   * Project Status
   */
  PROJECT_STATUS: {
    RECRUITING: 'recruiting',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled'
  },

  /**
   * Application Status
   */
  APPLICATION_STATUS: {
    PENDING: 'pending',
    ACCEPTED: 'accepted',
    REJECTED: 'rejected'
  },

  /**
   * Commitment Levels
   */
  COMMITMENT_LEVELS: {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high'
  },

  /**
   * Notification Types
   */
  NOTIFICATION_TYPES: {
    NOTE_APPROVED: 'note_approved',
    NOTE_REJECTED: 'note_rejected',
    POST_LIKED: 'post_liked',
    POST_COMMENTED: 'post_commented',
    BLOG_COMMENTED: 'blog_commented',
    REVIEW_APPROVED: 'review_approved',
    GROUP_INVITATION: 'group_invitation',
    PROJECT_APPLICATION: 'project_application',
    MARKETPLACE_MESSAGE: 'marketplace_message',
    EVENT_REMINDER: 'event_reminder',
    ATTENDANCE_ALERT: 'attendance_alert',
    SYSTEM: 'system'
  },

  /**
   * File Upload Limits (in bytes)
   */
  FILE_SIZE_LIMITS: {
    NOTES: parseInt(process.env.MAX_FILE_SIZE_NOTES) || 52428800, // 50MB
    IMAGE: parseInt(process.env.MAX_FILE_SIZE_IMAGE) || 5242880, // 5MB
    BOOK: parseInt(process.env.MAX_FILE_SIZE_BOOK) || 104857600, // 100MB
    PYQ: 20971520, // 20MB
    SYLLABUS: 10485760 // 10MB
  },

  /**
   * Allowed File Types
   */
  ALLOWED_FILE_TYPES: {
    DOCUMENTS: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    IMAGES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    BOOKS: ['application/pdf', 'application/epub+zip'],
    NOTES: ['application/pdf']
  },

  /**
   * Pagination Defaults
   */
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100
  },

  /**
   * Cache TTL (Time To Live) in seconds
   */
  CACHE_TTL: {
    USER_PROFILE: 900, // 15 minutes
    FEED: 300, // 5 minutes
    TRENDING: 3600, // 1 hour
    SEARCH: 600, // 10 minutes
    STATIC: 86400 // 24 hours
  },

  /**
   * Rate Limit Configuration
   */
  RATE_LIMITS: {
    AUTH: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 5 // 5 requests per window
    },
    API: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100 // 100 requests per window
    },
    UPLOAD: {
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 10 // 10 uploads per hour
    },
    SEARCH: {
      windowMs: 60 * 1000, // 1 minute
      max: 60 // 60 searches per minute
    }
  },

  /**
   * Grade Point Mapping
   */
  GRADE_POINTS: {
    'A+': 10,
    'A': 9,
    'B+': 8,
    'B': 7,
    'C+': 6,
    'C': 5,
    'D': 4,
    'F': 0
  },

  /**
   * Days of Week
   */
  DAYS_OF_WEEK: {
    MONDAY: 0,
    TUESDAY: 1,
    WEDNESDAY: 2,
    THURSDAY: 3,
    FRIDAY: 4,
    SATURDAY: 5,
    SUNDAY: 6
  },

  /**
   * Email Template Types
   */
  EMAIL_TEMPLATES: {
    VERIFICATION: 'verification',
    PASSWORD_RESET: 'password_reset',
    WELCOME: 'welcome',
    NOTIFICATION: 'notification'
  },

  /**
   * HTTP Status Codes
   */
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    TOO_MANY_REQUESTS: 429,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503
  }
};
