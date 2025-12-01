const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

/**
 * StudyGroup Model
 * Represents study groups for collaboration
 */
const StudyGroup = sequelize.define('StudyGroup', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  slug: {
    type: DataTypes.STRING(255),
    unique: true,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  creator_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  subject_ids: {
    type: DataTypes.ARRAY(DataTypes.INTEGER),
    defaultValue: [],
    comment: 'Related subjects'
  },
  member_ids: {
    type: DataTypes.ARRAY(DataTypes.UUID),
    defaultValue: []
  },
  max_members: {
    type: DataTypes.INTEGER,
    defaultValue: 10,
    validate: {
      min: 2,
      max: 50
    }
  },
  current_member_count: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  meeting_schedule: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'e.g., "Weekends 6 PM"'
  },
  meeting_mode: {
    type: DataTypes.ENUM('online', 'offline', 'hybrid'),
    defaultValue: 'hybrid'
  },
  location: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Meeting location for offline groups'
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  group_type: {
    type: DataTypes.ENUM('subject_specific', 'exam_prep', 'project', 'general', 'competitive_exam'),
    defaultValue: 'subject_specific'
  },
  privacy: {
    type: DataTypes.ENUM('public', 'private', 'invite_only'),
    defaultValue: 'public'
  },
  join_requests_pending: {
    type: DataTypes.ARRAY(DataTypes.UUID),
    defaultValue: []
  },
  rules: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  resources: {
    type: DataTypes.JSONB,
    defaultValue: {},
    comment: 'Shared resources URLs and files'
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'archived'),
    defaultValue: 'active'
  },
  is_verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Verified by moderators'
  }
}, {
  tableName: 'study_groups',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['creator_id']
    },
    {
      fields: ['slug']
    },
    {
      fields: ['group_type']
    },
    {
      fields: ['privacy']
    },
    {
      fields: ['status']
    }
  ]
});

module.exports = StudyGroup;
