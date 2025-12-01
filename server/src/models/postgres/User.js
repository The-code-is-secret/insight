/**
 * User Model (PostgreSQL)
 * 
 * Sequelize model for users table with authentication and profile data.
 */

const { DataTypes, Model } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../../config/database');
const { ROLES } = require('../../config/constants');

class User extends Model {
  /**
   * Hash password before saving
   */
  async hashPassword() {
    if (this.changed('password_hash')) {
      this.password_hash = await bcrypt.hash(this.password_hash, 10);
    }
  }
  
  /**
   * Verify password
   * @param {string} password - Plain text password
   * @returns {Promise<boolean>}
   */
  async verifyPassword(password) {
    return await bcrypt.compare(password, this.password_hash);
  }
  
  /**
   * Get public profile (exclude sensitive data)
   * @returns {Object}
   */
  getPublicProfile() {
    const {
      password_hash,
      email_verified,
      is_active,
      ...publicData
    } = this.toJSON();
    
    return publicData;
  }
  
  /**
   * Get safe profile (for authenticated users)
   * @returns {Object}
   */
  getSafeProfile() {
    const { password_hash, ...safeData } = this.toJSON();
    return safeData;
  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: {
          msg: 'Invalid email format'
        }
      }
    },
    email_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    full_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        len: {
          args: [2, 255],
          msg: 'Name must be between 2 and 255 characters'
        }
      }
    },
    roll_number: {
      type: DataTypes.STRING(50),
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
    batch_year: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: {
          args: 2000,
          msg: 'Invalid batch year'
        }
      }
    },
    profile_picture_url: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    role: {
      type: DataTypes.STRING(20),
      defaultValue: ROLES.STUDENT,
      validate: {
        isIn: {
          args: [Object.values(ROLES)],
          msg: 'Invalid role'
        }
      }
    },
    reputation_score: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    last_login_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true,
    underscored: true,
    hooks: {
      beforeSave: async (user) => {
        await user.hashPassword();
      }
    },
    defaultScope: {
      attributes: { exclude: ['password_hash'] }
    },
    scopes: {
      withPassword: {
        attributes: {}
      },
      active: {
        where: { is_active: true }
      }
    }
  }
);

module.exports = User;
