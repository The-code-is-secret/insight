const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

/**
 * CourseReview Model
 * Reviews and ratings for courses/subjects
 */
const CourseReview = sequelize.define('CourseReview', {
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
  reviewer_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  batch_year: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  semester: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 8
    }
  },
  difficulty_rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    },
    comment: '1 = Very Easy, 5 = Very Hard'
  },
  workload_rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    },
    comment: '1 = Very Light, 5 = Very Heavy'
  },
  career_relevance_rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    },
    comment: '1 = Not Relevant, 5 = Highly Relevant'
  },
  overall_rating: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: false
  },
  review_text: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  tips: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Tips for future students'
  },
  prerequisites: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Recommended prerequisites'
  },
  time_commitment_hours: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Average hours per week'
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
    comment: 'interesting, practical, theoretical, math-heavy, etc.'
  },
  helpful_count: {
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
  is_reported: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'course_reviews',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['subject_id']
    },
    {
      fields: ['reviewer_id']
    },
    {
      fields: ['batch_year']
    },
    {
      fields: ['approval_status']
    },
    {
      unique: true,
      fields: ['subject_id', 'reviewer_id', 'batch_year']
    }
  ],
  hooks: {
    beforeValidate: (review) => {
      // Calculate overall rating as average
      if (review.difficulty_rating && review.workload_rating && review.career_relevance_rating) {
        const avg = (review.difficulty_rating + review.workload_rating + review.career_relevance_rating) / 3;
        review.overall_rating = avg.toFixed(2);
      }
    }
  }
});

module.exports = CourseReview;
