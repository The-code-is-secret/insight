/**
 * Note Model (PostgreSQL)
 * 
 * Sequelize model for academic notes/resources.
 */

const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');
const { APPROVAL_STATUS } = require('../../config/constants');

class Note extends Model {}

Note.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Title is required'
        },
        len: {
          args: [3, 255],
          msg: 'Title must be between 3 and 255 characters'
        }
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    subject_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'subjects',
        key: 'id'
      }
    },
    uploaded_by: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    file_url: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    file_size: {
      type: DataTypes.BIGINT,
      allowNull: true
    },
    file_type: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    semester: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 1,
        max: 8
      }
    },
    batch_year: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    approval_status: {
      type: DataTypes.STRING(20),
      defaultValue: APPROVAL_STATUS.PENDING,
      validate: {
        isIn: {
          args: [Object.values(APPROVAL_STATUS)],
          msg: 'Invalid approval status'
        }
      }
    },
    approved_by: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    approval_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    rejection_reason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    download_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    view_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    tags: {
      type: DataTypes.ARRAY(DataTypes.TEXT),
      defaultValue: []
    },
    is_trending: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  },
  {
    sequelize,
    modelName: 'Note',
    tableName: 'notes',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['subject_id']
      },
      {
        fields: ['approval_status']
      },
      {
        fields: ['is_trending']
      },
      {
        fields: ['created_at']
      }
    ],
    scopes: {
      approved: {
        where: { approval_status: APPROVAL_STATUS.APPROVED }
      },
      pending: {
        where: { approval_status: APPROVAL_STATUS.PENDING }
      },
      trending: {
        where: { is_trending: true }
      }
    }
  }
);

module.exports = Note;
