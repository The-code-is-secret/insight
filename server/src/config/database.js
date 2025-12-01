/**
 * Database Configuration
 * 
 * Configures connections for PostgreSQL, MongoDB, and Redis.
 * Provides singleton instances and health check utilities.
 */

const { Sequelize } = require('sequelize');
const mongoose = require('mongoose');
const redis = require('redis');
const logger = require('./logger');

/**
 * PostgreSQL Configuration using Sequelize ORM
 */
const sequelize = new Sequelize(
  process.env.POSTGRES_DB,
  process.env.POSTGRES_USER,
  process.env.POSTGRES_PASSWORD,
  {
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? (msg) => logger.debug(msg) : false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true
    }
  }
);

/**
 * MongoDB Configuration using Mongoose
 */
const connectMongoDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    logger.info('MongoDB connected successfully');
  } catch (error) {
    logger.error('MongoDB connection error:', error);
    throw error;
  }
};

// MongoDB event listeners
mongoose.connection.on('error', (err) => {
  logger.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  logger.info('MongoDB reconnected');
});

/**
 * Redis Configuration
 */
const redisClient = redis.createClient({
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
  },
  password: process.env.REDIS_PASSWORD || undefined,
  database: 0,
});

// Redis event listeners
redisClient.on('error', (err) => {
  logger.error('Redis connection error:', err);
});

redisClient.on('connect', () => {
  logger.info('Redis connected successfully');
});

redisClient.on('reconnecting', () => {
  logger.warn('Redis reconnecting...');
});

/**
 * Connect Redis client
 */
const connectRedis = async () => {
  try {
    await redisClient.connect();
    logger.info('Redis client connected');
  } catch (error) {
    logger.error('Redis connection error:', error);
    throw error;
  }
};

/**
 * Test PostgreSQL database connection
 */
const testPostgresConnection = async () => {
  try {
    await sequelize.authenticate();
    logger.info('PostgreSQL connection established successfully');
    return true;
  } catch (error) {
    logger.error('Unable to connect to PostgreSQL:', error);
    return false;
  }
};

/**
 * Sync all PostgreSQL models
 * @param {boolean} force - If true, drops existing tables
 */
const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force, alter: !force });
    logger.info(`Database synchronized ${force ? '(with force)' : ''}`);
  } catch (error) {
    logger.error('Database synchronization error:', error);
    throw error;
  }
};

/**
 * Close all database connections gracefully
 */
const closeConnections = async () => {
  try {
    await sequelize.close();
    await mongoose.connection.close();
    await redisClient.quit();
    logger.info('All database connections closed');
  } catch (error) {
    logger.error('Error closing connections:', error);
    throw error;
  }
};

/**
 * Health check for all databases
 */
const healthCheck = async () => {
  const status = {
    postgres: false,
    mongodb: false,
    redis: false
  };

  try {
    await sequelize.authenticate();
    status.postgres = true;
  } catch (error) {
    logger.error('PostgreSQL health check failed:', error.message);
  }

  try {
    status.mongodb = mongoose.connection.readyState === 1;
  } catch (error) {
    logger.error('MongoDB health check failed:', error.message);
  }

  try {
    await redisClient.ping();
    status.redis = true;
  } catch (error) {
    logger.error('Redis health check failed:', error.message);
  }

  return status;
};

module.exports = {
  sequelize,
  mongoose,
  redisClient,
  connectMongoDB,
  connectRedis,
  testPostgresConnection,
  syncDatabase,
  closeConnections,
  healthCheck
};
