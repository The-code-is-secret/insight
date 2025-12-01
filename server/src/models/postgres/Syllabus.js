const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

/**
 * Syllabus Model
 * Stores course syllabi for subjects
 */
const Syllabus = sequelize.define('Syllabus', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  subject_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'subjects',
      key: 'id'
    }
  },
  uploader_id: {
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
  academic_year: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: 'Format: 2024-25'
  },
  file_url: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  file_size: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  file_type: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Extracted text content for search'
  },
  topics_covered: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  download_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  view_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  approval_status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  approved_by: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  approved_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  is_official: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Whether this is an official syllabus from institute'
  }
}, {
  tableName: 'syllabi',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['subject_id']
    },
    {
      fields: ['academic_year']
    },
    {
      fields: ['approval_status']
    },
    {
      fields: ['is_official']
    }
  ]
});

module.exports = Syllabus;
