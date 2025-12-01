/**
 * Background Jobs Index
 * 
 * Initializes all background job queues using Bull.
 */

const Queue = require('bull');
const redis = require('../config/redis');

// Create queues
const emailQueue = new Queue('email', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  }
});

const fileProcessingQueue = new Queue('file-processing', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  }
});

const searchIndexingQueue = new Queue('search-indexing', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  }
});

const analyticsQueue = new Queue('analytics', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  }
});

const cleanupQueue = new Queue('cleanup', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  }
});

// Import processors
require('./emailJobs')(emailQueue);
require('./fileProcessingJobs')(fileProcessingQueue);
require('./searchIndexingJobs')(searchIndexingQueue);
require('./analyticsJobs')(analyticsQueue);
require('./cleanupJobs')(cleanupQueue);

// Queue event listeners
const queues = [emailQueue, fileProcessingQueue, searchIndexingQueue, analyticsQueue, cleanupQueue];

queues.forEach(queue => {
  queue.on('completed', (job) => {
    console.log(`Job ${job.id} in queue ${queue.name} completed`);
  });

  queue.on('failed', (job, err) => {
    console.error(`Job ${job.id} in queue ${queue.name} failed:`, err.message);
  });

  queue.on('stalled', (job) => {
    console.warn(`Job ${job.id} in queue ${queue.name} stalled`);
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Closing job queues...');
  await Promise.all(queues.map(q => q.close()));
});

module.exports = {
  emailQueue,
  fileProcessingQueue,
  searchIndexingQueue,
  analyticsQueue,
  cleanupQueue
};
