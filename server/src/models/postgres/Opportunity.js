const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

/**
 * Opportunity Model
 * Internships, jobs, scholarships, and other opportunities
 */
const Opportunity = sequelize.define('Opportunity', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  poster_id: {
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
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  opportunity_type: {
    type: DataTypes.ENUM('internship', 'job', 'scholarship', 'competition', 'research', 'conference', 'workshop', 'other'),
    allowNull: false
  },
  company_organization: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  location: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  work_mode: {
    type: DataTypes.ENUM('remote', 'onsite', 'hybrid'),
    allowNull: true
  },
  duration: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'e.g., "3 months", "Full-time"'
  },
  stipend: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'e.g., "₹10000/month", "Unpaid"'
  },
  eligibility_criteria: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  skills_required: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  application_deadline: {
    type: DataTypes.DATE,
    allowNull: true
  },
  apply_link: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  contact_email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  logo_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  view_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  saved_count: {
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
  status: {
    type: DataTypes.ENUM('active', 'expired', 'closed'),
    defaultValue: 'active'
  },
  is_featured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Verified by moderators'
  }
}, {
  tableName: 'opportunities',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['poster_id']
    },
    {
      fields: ['slug']
    },
    {
      fields: ['opportunity_type']
    },
    {
      fields: ['status']
    },
    {
      fields: ['approval_status']
    },
    {
      fields: ['application_deadline']
    },
    {
      fields: ['is_featured']
    }
  ]
});

module.exports = Opportunity;
