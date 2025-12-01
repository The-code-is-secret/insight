/**
 * Branch Model (PostgreSQL)
 * 
 * Sequelize model for academic branches/departments.
 */

const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class Branch extends Model {}

Branch.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Branch name is required'
        }
      }
    },
    code: {
      type: DataTypes.STRING(10),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: {
          msg: 'Branch code is required'
        },
        isUppercase: true
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'Branch',
    tableName: 'branches',
    timestamps: true,
    underscored: true
  }
);

module.exports = Branch;
