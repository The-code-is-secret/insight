const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

/**
 * ProfessorReview Model
 * Reviews and ratings for professors
 */
const ProfessorReview = sequelize.define('ProfessorReview', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  professor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'professors',
      key: 'id'
    }
  },
  reviewer_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    comment: 'Anonymous to professors but tracked for moderation'
  },
  subject_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'subjects',
      key: 'id'
    }
  },
  academic_year: {
    type: DataTypes.STRING(10),
    allowNull: false,
    comment: 'Format: 2024-25'
  },
  teaching_quality_rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  accessibility_rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  grading_fairness_rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  course_content_rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  overall_rating: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: false,
    comment: 'Calculated average of all ratings'
  },
  review_text: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  would_take_again: {
    type: DataTypes.BOOLEAN,
    allowNull: true
  },
  attendance_mandatory: {
    type: DataTypes.BOOLEAN,
    allowNull: true
  },
  difficulty_level: {
    type: DataTypes.ENUM('very_easy', 'easy', 'moderate', 'hard', 'very_hard'),
    allowNull: true
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
    comment: 'helpful, responsive, strict, lenient, etc.'
  },
  helpful_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Number of users who found this review helpful'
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
  is_reported: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  report_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'professor_reviews',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['professor_id']
    },
    {
      fields: ['reviewer_id']
    },
    {
      fields: ['subject_id']
    },
    {
      fields: ['approval_status']
    },
    {
      unique: true,
      fields: ['professor_id', 'reviewer_id', 'subject_id', 'academic_year']
    }
  ],
  hooks: {
    beforeValidate: (review) => {
      // Calculate overall rating as average of all ratings
      if (review.teaching_quality_rating && review.accessibility_rating && 
          review.grading_fairness_rating && review.course_content_rating) {
        const avg = (
          review.teaching_quality_rating +
          review.accessibility_rating +
          review.grading_fairness_rating +
          review.course_content_rating
        ) / 4;
        review.overall_rating = avg.toFixed(2);
      }
    }
  }
});

module.exports = ProfessorReview;
