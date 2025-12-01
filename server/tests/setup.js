const { sequelize, connectMongoDB, connectRedis } = require('../src/config/database');

let mongoConnection;
let redisConnection;

// Setup before all tests
beforeAll(async () => {
  // Set test environment
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-secret';
  process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';

  try {
    // Connect to test databases
    await sequelize.authenticate();
    console.log('PostgreSQL connected for testing');

    mongoConnection = await connectMongoDB();
    console.log('MongoDB connected for testing');

    redisConnection = await connectRedis();
    console.log('Redis connected for testing');
  } catch (error) {
    console.error('Database connection failed:', error);
    throw error;
  }
});

// Cleanup after all tests
afterAll(async () => {
  try {
    // Close all database connections
    await sequelize.close();
    
    if (mongoConnection) {
      await mongoConnection.connection.close();
    }
    
    if (redisConnection) {
      await redisConnection.quit();
    }
    
    console.log('All database connections closed');
  } catch (error) {
    console.error('Error closing connections:', error);
  }
});

// Global error handler for unhandled rejections
process.on('unhandledRejection', (error) => {
  console.error('Unhandled Promise Rejection:', error);
  process.exit(1);
});
