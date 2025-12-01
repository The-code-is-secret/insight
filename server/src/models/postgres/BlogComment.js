const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

/**
 * BlogComment Model
 * Comments on blog posts
 */
const BlogComment = sequelize.define('BlogComment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  blog_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'blogs',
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
      model: 'blog_comments',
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
  is_edited: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  edited_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'blog_comments',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['blog_id']
    },
    {
      fields: ['author_id']
    },
    {
      fields: ['parent_comment_id']
    }
  ]
});

module.exports = BlogComment;
