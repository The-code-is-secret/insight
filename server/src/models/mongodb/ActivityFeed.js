/**
 * Activity Feed Model (MongoDB)
 * 
 * Mongoose model for user activity feeds and social interactions.
 */

const mongoose = require('mongoose');

const activityFeedSchema = new mongoose.Schema(
  {
    userId: {
      type: String, // UUID from PostgreSQL
      required: true,
      index: true
    },
    activityType: {
      type: String,
      required: true,
      enum: [
        'note_uploaded',
        'blog_published',
        'post_created',
        'comment_added',
        'listing_created',
        'review_posted',
        'group_joined',
        'achievement_unlocked'
      ]
    },
    entityType: {
      type: String,
      required: true,
      enum: ['note', 'blog', 'post', 'marketplace', 'review', 'group', 'achievement']
    },
    entityId: {
      type: String, // UUID from PostgreSQL
      required: true
    },
    actorId: {
      type: String, // UUID from PostgreSQL
      required: true
    },
    actorName: {
      type: String,
      required: true
    },
    actorProfilePic: {
      type: String
    },
    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    visibility: {
      branches: [Number],
      batches: [Number],
      isPublic: {
        type: Boolean,
        default: true
      }
    },
    interactions: {
      likes: {
        type: Number,
        default: 0
      },
      comments: {
        type: Number,
        default: 0
      },
      shares: {
        type: Number,
        default: 0
      }
    }
  },
  {
    timestamps: true,
    collection: 'activity_feeds'
  }
);

// Indexes for efficient queries
activityFeedSchema.index({ userId: 1, createdAt: -1 });
activityFeedSchema.index({ activityType: 1, createdAt: -1 });
activityFeedSchema.index({ 'visibility.isPublic': 1, createdAt: -1 });
activityFeedSchema.index({ createdAt: -1 });

// TTL index to auto-delete old activities after 90 days
activityFeedSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });

const ActivityFeed = mongoose.model('ActivityFeed', activityFeedSchema);

module.exports = ActivityFeed;
