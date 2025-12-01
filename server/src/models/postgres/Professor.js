const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

/**
 * Professor Model
 * Represents faculty members who can be reviewed
 */
const Professor = sequelize.define('Professor', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  designation: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Professor, Associate Professor, Assistant Professor, etc.'
  },
  branch_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'branches',
      key: 'id'
    }
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  specialization: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
    comment: 'Areas of expertise'
  },
  profile_image_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  bio: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  research_interests: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  overall_rating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0.0,
    validate: {
      min: 0,
      max: 5
    }
  },
  teaching_quality_rating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0.0
  },
  accessibility_rating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0.0
  },
  grading_fairness_rating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0.0
  },
  total_reviews: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  would_take_again_percent: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Percentage of students who would take again'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'professors',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['branch_id']
    },
    {
      fields: ['name']
    },
    {
      fields: ['overall_rating']
    },
    {
      fields: ['is_active']
    }
  ]
});

module.exports = Professor;
