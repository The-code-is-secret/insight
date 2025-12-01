const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

/**
 * Subject Model
 * Represents academic subjects/courses offered by the institute
 */
const Subject = sequelize.define('Subject', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  code: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  branch_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'branches',
      key: 'id'
    }
  },
  semester: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 8
    }
  },
  credits: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 3
  },
  subject_type: {
    type: DataTypes.ENUM('core', 'elective', 'lab', 'project', 'open_elective'),
    defaultValue: 'core'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  syllabus_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'subjects',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['branch_id', 'semester']
    },
    {
      fields: ['code']
    },
    {
      fields: ['is_active']
    }
  ]
});

module.exports = Subject;
