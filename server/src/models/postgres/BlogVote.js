const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

/**
 * BlogVote Model
 * Stores upvotes/downvotes for blogs
 */
const BlogVote = sequelize.define('BlogVote', {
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
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  vote_type: {
    type: DataTypes.ENUM('upvote', 'downvote'),
    allowNull: false
  }
}, {
  tableName: 'blog_votes',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['blog_id', 'user_id'],
      name: 'blog_votes_blog_user_unique'
    },
    {
      fields: ['blog_id']
    },
    {
      fields: ['user_id']
    }
  ]
});

module.exports = BlogVote;
