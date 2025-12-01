const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

/**
 * LostFound Model
 * Lost and found items on campus
 */
const LostFound = sequelize.define('LostFound', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  reporter_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  item_type: {
    type: DataTypes.ENUM('lost', 'found'),
    allowNull: false
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  category: {
    type: DataTypes.ENUM('electronics', 'documents', 'accessories', 'books', 'clothing', 'keys', 'wallets', 'bags', 'other'),
    allowNull: false
  },
  location: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Where it was lost/found'
  },
  date_reported: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  images: {
    type: DataTypes.ARRAY(DataTypes.TEXT),
    defaultValue: []
  },
  contact_info: {
    type: DataTypes.JSONB,
    allowNull: true,
    comment: 'Phone, email for contact'
  },
  status: {
    type: DataTypes.ENUM('active', 'matched', 'claimed', 'closed'),
    defaultValue: 'active'
  },
  matched_with: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'lost_founds',
      key: 'id'
    },
    comment: 'ID of the matching lost/found item'
  },
  claimed_by: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  claimed_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  view_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'lost_founds',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['reporter_id']
    },
    {
      fields: ['item_type']
    },
    {
      fields: ['category']
    },
    {
      fields: ['status']
    },
    {
      fields: ['date_reported']
    }
  ]
});

module.exports = LostFound;
