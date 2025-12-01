/**
 * Elasticsearch Configuration
 * 
 * Configures Elasticsearch client for full-text search capabilities.
 */

const { Client } = require('@elastic/elasticsearch');
const logger = require('./logger');

/**
 * Create Elasticsearch client
 */
const esClient = new Client({
  node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
  maxRetries: 5,
  requestTimeout: 60000,
  sniffOnStart: false
});

/**
 * Test Elasticsearch connection
 */
const testElasticsearchConnection = async () => {
  try {
    const health = await esClient.cluster.health();
    logger.info(`Elasticsearch cluster health: ${health.status}`);
    return true;
  } catch (error) {
    logger.error('Elasticsearch connection error:', error);
    return false;
  }
};

/**
 * Index names
 */
const INDICES = {
  NOTES: 'notes',
  BOOKS: 'books',
  BLOGS: 'blogs',
  MARKETPLACE: 'marketplace',
  USERS: 'users',
  OPPORTUNITIES: 'opportunities'
};

/**
 * Create index with mapping
 */
const createIndex = async (indexName, mapping) => {
  try {
    const exists = await esClient.indices.exists({ index: indexName });
    
    if (!exists) {
      await esClient.indices.create({
        index: indexName,
        body: {
          settings: {
            number_of_shards: 1,
            number_of_replicas: 1,
            analysis: {
              analyzer: {
                custom_analyzer: {
                  type: 'custom',
                  tokenizer: 'standard',
                  filter: ['lowercase', 'asciifolding', 'stop', 'snowball']
                }
              }
            }
          },
          mappings: mapping
        }
      });
      logger.info(`Index ${indexName} created successfully`);
    }
  } catch (error) {
    logger.error(`Error creating index ${indexName}:`, error);
    throw error;
  }
};

/**
 * Initialize all indices
 */
const initializeIndices = async () => {
  try {
    // Notes index
    await createIndex(INDICES.NOTES, {
      properties: {
        title: { type: 'text', analyzer: 'custom_analyzer' },
        description: { type: 'text', analyzer: 'custom_analyzer' },
        subject_id: { type: 'integer' },
        subject_name: { type: 'text' },
        semester: { type: 'integer' },
        batch_year: { type: 'integer' },
        tags: { type: 'keyword' },
        uploader_name: { type: 'text' },
        created_at: { type: 'date' },
        download_count: { type: 'integer' },
        view_count: { type: 'integer' }
      }
    });

    // Books index
    await createIndex(INDICES.BOOKS, {
      properties: {
        title: { type: 'text', analyzer: 'custom_analyzer' },
        author: { type: 'text', analyzer: 'custom_analyzer' },
        isbn: { type: 'keyword' },
        publisher: { type: 'text' },
        description: { type: 'text', analyzer: 'custom_analyzer' },
        subject_name: { type: 'text' },
        created_at: { type: 'date' }
      }
    });

    // Blogs index
    await createIndex(INDICES.BLOGS, {
      properties: {
        title: { type: 'text', analyzer: 'custom_analyzer' },
        content: { type: 'text', analyzer: 'custom_analyzer' },
        excerpt: { type: 'text' },
        category: { type: 'keyword' },
        tags: { type: 'keyword' },
        author_name: { type: 'text' },
        created_at: { type: 'date' },
        view_count: { type: 'integer' }
      }
    });

    // Marketplace index
    await createIndex(INDICES.MARKETPLACE, {
      properties: {
        title: { type: 'text', analyzer: 'custom_analyzer' },
        description: { type: 'text', analyzer: 'custom_analyzer' },
        category: { type: 'keyword' },
        listing_type: { type: 'keyword' },
        price: { type: 'float' },
        condition: { type: 'keyword' },
        seller_name: { type: 'text' },
        created_at: { type: 'date' }
      }
    });

    // Users index
    await createIndex(INDICES.USERS, {
      properties: {
        full_name: { type: 'text', analyzer: 'custom_analyzer' },
        roll_number: { type: 'keyword' },
        email: { type: 'keyword' },
        branch_name: { type: 'text' },
        batch_year: { type: 'integer' },
        bio: { type: 'text' }
      }
    });

    // Opportunities index
    await createIndex(INDICES.OPPORTUNITIES, {
      properties: {
        title: { type: 'text', analyzer: 'custom_analyzer' },
        description: { type: 'text', analyzer: 'custom_analyzer' },
        opportunity_type: { type: 'keyword' },
        company_organization: { type: 'text' },
        tags: { type: 'keyword' },
        deadline: { type: 'date' },
        created_at: { type: 'date' }
      }
    });

    logger.info('All Elasticsearch indices initialized');
  } catch (error) {
    logger.error('Error initializing Elasticsearch indices:', error);
  }
};

/**
 * Delete index
 */
const deleteIndex = async (indexName) => {
  try {
    const exists = await esClient.indices.exists({ index: indexName });
    if (exists) {
      await esClient.indices.delete({ index: indexName });
      logger.info(`Index ${indexName} deleted successfully`);
    }
  } catch (error) {
    logger.error(`Error deleting index ${indexName}:`, error);
  }
};

module.exports = {
  esClient,
  INDICES,
  testElasticsearchConnection,
  createIndex,
  initializeIndices,
  deleteIndex
};
