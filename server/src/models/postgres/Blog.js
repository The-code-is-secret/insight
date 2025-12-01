const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');
const slugify = require('slugify');

/**
 * Blog Model
 * Represents blog posts written by users
 */
const Blog = sequelize.define('Blog', {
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
  title: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  slug: {
    type: DataTypes.STRING(500),
    unique: true,
    allowNull: false
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  excerpt: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Short summary for preview'
  },
  cover_image_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  category: {
    type: DataTypes.ENUM('technical', 'experience', 'career', 'campus_life', 'internship', 'placement', 'tutorial', 'other'),
    defaultValue: 'other'
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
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
  view_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  comment_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  reading_time: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Estimated reading time in minutes'
  },
  status: {
    type: DataTypes.ENUM('draft', 'published', 'archived'),
    defaultValue: 'published'
  },
  is_featured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  published_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  is_reported: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'blogs',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['author_id']
    },
    {
      fields: ['slug']
    },
    {
      fields: ['category']
    },
    {
      fields: ['status']
    },
    {
      fields: ['is_featured']
    },
    {
      fields: ['published_at']
    }
  ],
  hooks: {
    beforeValidate: (blog) => {
      if (blog.title && !blog.slug) {
        blog.slug = slugify(blog.title, { lower: true, strict: true }) + '-' + Date.now();
      }
      
      // Calculate reading time if not provided
      if (blog.content && !blog.reading_time) {
        const wordsPerMinute = 200;
        const wordCount = blog.content.trim().split(/\s+/).length;
        blog.reading_time = Math.ceil(wordCount / wordsPerMinute);
      }
      
      // Generate excerpt if not provided
      if (blog.content && !blog.excerpt) {
        blog.excerpt = blog.content.substring(0, 200) + '...';
      }
    }
  }
});

module.exports = Blog;
