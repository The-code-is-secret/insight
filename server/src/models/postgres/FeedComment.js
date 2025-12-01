const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

/**
 * FeedComment Model
 * Comments on feed posts
 */
const FeedComment = sequelize.define('FeedComment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  post_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'feed_posts',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  author_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  parent_comment_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'feed_comments',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  like_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  reply_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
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
  }
}, {
  tableName: 'feed_comments',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['post_id']
    },
    {
      fields: ['author_id']
    },
    {
      fields: ['parent_comment_id']
    }
  ]
});

module.exports = FeedComment;
