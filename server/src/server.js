/**
 * Server Entry Point
 * 
 * Initializes database connections and starts the HTTP server.
 */

require('dotenv').config();

const http = require('http');
const app = require('./app');
const logger = require('./config/logger');
const {
  sequelize,
  connectMongoDB,
  connectRedis,
  testPostgresConnection,
  healthCheck
} = require('./config/database');
const { testElasticsearchConnection, initializeIndices } = require('./config/elasticsearch');
const { ensureDirectories } = require('./config/storage');
const { verifyEmailConfig } = require('./config/email');

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

/**
 * Initialize all services
 */
const initializeServices = async () => {
  try {
    logger.logStartup();
    
    // Test PostgreSQL connection
    logger.info('Connecting to PostgreSQL...');
    const pgConnected = await testPostgresConnection();
    if (!pgConnected) {
      throw new Error('PostgreSQL connection failed');
    }
    
    // Sync PostgreSQL database (only in development)
    if (NODE_ENV === 'development') {
      await sequelize.sync({ alter: false });
      logger.info('Database synchronized');
    }
    
    // Connect to MongoDB
    logger.info('Connecting to MongoDB...');
    await connectMongoDB();
    
    // Connect to Redis
    logger.info('Connecting to Redis...');
    await connectRedis();
    
    // Test Elasticsearch connection
    logger.info('Connecting to Elasticsearch...');
    const esConnected = await testElasticsearchConnection();
    if (esConnected) {
      await initializeIndices();
    } else {
      logger.warn('Elasticsearch not available - search features will be limited');
    }
    
    // Verify email configuration
    logger.info('Verifying email configuration...');
    const emailConfigured = await verifyEmailConfig();
    if (!emailConfigured) {
      logger.warn('Email configuration failed - email features will be disabled');
    }
    
    // Ensure upload directories exist
    await ensureDirectories();
    logger.info('Upload directories initialized');
    
    logger.info('All services initialized successfully');
    
    return true;
  } catch (error) {
    logger.error('Service initialization failed:', error);
    return false;
  }
};

/**
 * Start HTTP server
 */
const startServer = async () => {
  try {
    // Initialize services
    const initialized = await initializeServices();
    
    if (!initialized && NODE_ENV === 'production') {
      logger.error('Failed to initialize required services');
      process.exit(1);
    }
    
    // Create HTTP server
    const server = http.createServer(app);
    app.server = server;
    
    // Initialize Socket.io (if needed)
    // const io = require('./websocket')(server);
    
    // Start listening
    server.listen(PORT, () => {
      logger.info('='.repeat(60));
      logger.info(`✅ Server is running on port ${PORT}`);
      logger.info(`📍 Environment: ${NODE_ENV}`);
      logger.info(`🔗 API URL: http://localhost:${PORT}/api/v1`);
      logger.info(`💚 Health Check: http://localhost:${PORT}/health`);
      logger.info('='.repeat(60));
    });
    
    // Handle server errors
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`Port ${PORT} is already in use`);
      } else {
        logger.error('Server error:', error);
      }
      process.exit(1);
    });
    
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

/**
 * Health check endpoint handler
 */
app.get('/api/health/detailed', async (req, res) => {
  try {
    const health = await healthCheck();
    const status = Object.values(health).every(v => v === true);
    
    res.status(status ? 200 : 503).json({
      success: status,
      services: health,
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'Health check failed',
      error: error.message
    });
  }
});

// Start the server
if (require.main === module) {
  startServer();
}

module.exports = app;
