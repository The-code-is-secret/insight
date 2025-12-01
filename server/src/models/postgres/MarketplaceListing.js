const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

/**
 * MarketplaceListing Model
 * Represents items for sale in the campus marketplace
 */
const MarketplaceListing = sequelize.define('MarketplaceListing', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  seller_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  title: {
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
  category: {
    type: DataTypes.ENUM('books', 'electronics', 'furniture', 'stationery', 'sports', 'hostel_items', 'other'),
    allowNull: false
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  condition: {
    type: DataTypes.ENUM('new', 'like_new', 'good', 'fair', 'poor'),
    defaultValue: 'good'
  },
  is_negotiable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  images: {
    type: DataTypes.ARRAY(DataTypes.TEXT),
    defaultValue: []
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  location: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Hostel/Block location'
  },
  contact_preference: {
    type: DataTypes.ENUM('in_app', 'phone', 'email', 'any'),
    defaultValue: 'in_app'
  },
  phone_number: {
    type: DataTypes.STRING(20),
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
  status: {
    type: DataTypes.ENUM('active', 'sold', 'reserved', 'expired', 'deleted'),
    defaultValue: 'active'
  },
  sold_to: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  sold_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Auto-archive after 90 days'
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
  tableName: 'marketplace_listings',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['seller_id']
    },
    {
      fields: ['category']
    },
    {
      fields: ['status']
    },
    {
      fields: ['slug']
    },
    {
      fields: ['price']
    },
    {
      fields: ['created_at']
    }
  ]
});

module.exports = MarketplaceListing;
