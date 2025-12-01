const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

/**
 * Event Model
 * Campus events and activities
 */
const Event = sequelize.define('Event', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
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
  organizer_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  organizer_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Club/Society name'
  },
  event_type: {
    type: DataTypes.ENUM('workshop', 'seminar', 'competition', 'cultural', 'sports', 'tech_fest', 'meetup', 'hackathon', 'webinar', 'other'),
    defaultValue: 'other'
  },
  venue: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  event_date: {
    type: DataTypes.DATE,
    allowNull: false
  },
  end_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  start_time: {
    type: DataTypes.TIME,
    allowNull: true
  },
  end_time: {
    type: DataTypes.TIME,
    allowNull: true
  },
  registration_required: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  registration_link: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  registration_deadline: {
    type: DataTypes.DATE,
    allowNull: true
  },
  max_participants: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  cover_image_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  interested_users: {
    type: DataTypes.ARRAY(DataTypes.UUID),
    defaultValue: []
  },
  going_users: {
    type: DataTypes.ARRAY(DataTypes.UUID),
    defaultValue: []
  },
  interested_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  going_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  view_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  contact_email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  contact_phone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('upcoming', 'ongoing', 'completed', 'cancelled'),
    defaultValue: 'upcoming'
  },
  is_featured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'events',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['organizer_id']
    },
    {
      fields: ['slug']
    },
    {
      fields: ['event_type']
    },
    {
      fields: ['event_date']
    },
    {
      fields: ['status']
    },
    {
      fields: ['is_featured']
    }
  ]
});

module.exports = Event;
