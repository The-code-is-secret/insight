const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

/**
 * FeedPost Model
 * Represents social feed posts by users
 */
const FeedPost = sequelize.define('FeedPost', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  author_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  post_type: {
    type: DataTypes.ENUM('text', 'image', 'link', 'poll', 'question'),
    defaultValue: 'text'
  },
  images: {
    type: DataTypes.ARRAY(DataTypes.TEXT),
    defaultValue: []
  },
  link_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  link_preview: {
    type: DataTypes.JSONB,
    allowNull: true,
    comment: 'Link metadata (title, description, image)'
  },
  poll_options: {
    type: DataTypes.JSONB,
    allowNull: true,
    comment: 'Poll options with vote counts'
  },
  poll_ends_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  mentioned_users: {
    type: DataTypes.ARRAY(DataTypes.UUID),
    defaultValue: []
  },
  upvote_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  downvote_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  comment_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  share_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  view_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  visibility: {
    type: DataTypes.ENUM('public', 'friends', 'private'),
    defaultValue: 'public'
  },
  is_pinned: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_edited: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  edited_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  is_reported: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  report_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('active', 'hidden', 'deleted', 'moderated'),
    defaultValue: 'active'
  }
}, {
  tableName: 'feed_posts',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['author_id']
    },
    {
      fields: ['post_type']
    },
    {
      fields: ['created_at']
    },
    {
      fields: ['status']
    },
    {
      fields: ['is_pinned']
    }
  ]
});

module.exports = FeedPost;
