/**
 * Search Service
 * 
 * Unified search across all resources using Elasticsearch
 */

const { elasticsearchClient } = require('../config/elasticsearch');
const { AppError } = require('../utils/errorUtils');
const logger = require('../config/logger');

class SearchService {
  /**
   * Search across all resources
   */
  async globalSearch(query, filters = {}) {
    try {
      const { types = [], page = 1, limit = 20 } = filters;
      
      // Determine which indices to search
      let indices = ['notes', 'books', 'pyqs', 'marketplace', 'blogs', 'professors', 'courses'];
      if (types && types.length > 0) {
        indices = indices.filter(idx => types.includes(idx));
      }

      const from = (page - 1) * limit;

      const searchBody = {
        from,
        size: limit,
        query: {
          multi_match: {
            query,
            fields: ['title^3', 'description^2', 'content', 'author', 'tags'],
            fuzziness: 'AUTO'
          }
        },
        highlight: {
          fields: {
            title: {},
            description: {},
            content: { fragment_size: 150 }
          }
        }
      };

      const results = await elasticsearchClient.search({
        index: indices.join(','),
        body: searchBody
      });

      const hits = results.hits.hits.map(hit => ({
        type: hit._index,
        id: hit._id,
        score: hit._score,
        data: hit._source,
        highlights: hit.highlight
      }));

      return {
        results: hits,
        total: results.hits.total.value,
        pagination: {
          page,
          limit,
          pages: Math.ceil(results.hits.total.value / limit)
        }
      };
    } catch (error) {
      logger.error('Error performing global search:', error);
      throw new AppError('Search failed', 500);
    }
  }

  /**
   * Search notes
   */
  async searchNotes(query, filters = {}) {
    try {
      const { subject_id, semester, batch_year, page = 1, limit = 20 } = filters;
      
      const must = [
        {
          multi_match: {
            query,
            fields: ['title^2', 'description', 'tags'],
            fuzziness: 'AUTO'
          }
        }
      ];

      const filter = [];
      if (subject_id) filter.push({ term: { subject_id } });
      if (semester) filter.push({ term: { semester } });
      if (batch_year) filter.push({ term: { batch_year } });
      filter.push({ term: { approval_status: 'approved' } });

      const from = (page - 1) * limit;

      const results = await elasticsearchClient.search({
        index: 'notes',
        body: {
          from,
          size: limit,
          query: {
            bool: {
              must,
              filter
            }
          },
          sort: [
            { '_score': { order: 'desc' } },
            { 'created_at': { order: 'desc' } }
          ]
        }
      });

      return {
        notes: results.hits.hits.map(hit => ({ id: hit._id, ...hit._source })),
        total: results.hits.total.value,
        pagination: {
          page,
          limit,
          pages: Math.ceil(results.hits.total.value / limit)
        }
      };
    } catch (error) {
      logger.error('Error searching notes:', error);
      throw new AppError('Failed to search notes', 500);
    }
  }

  /**
   * Search marketplace listings
   */
  async searchMarketplace(query, filters = {}) {
    try {
      const { category, condition, min_price, max_price, page = 1, limit = 20 } = filters;
      
      const must = [
        {
          multi_match: {
            query,
            fields: ['title^2', 'description'],
            fuzziness: 'AUTO'
          }
        }
      ];

      const filter = [{ term: { status: 'active' } }];
      if (category) filter.push({ term: { category } });
      if (condition) filter.push({ term: { condition } });
      if (min_price || max_price) {
        const range = {};
        if (min_price) range.gte = min_price;
        if (max_price) range.lte = max_price;
        filter.push({ range: { price: range } });
      }

      const from = (page - 1) * limit;

      const results = await elasticsearchClient.search({
        index: 'marketplace',
        body: {
          from,
          size: limit,
          query: {
            bool: {
              must,
              filter
            }
          }
        }
      });

      return {
        listings: results.hits.hits.map(hit => ({ id: hit._id, ...hit._source })),
        total: results.hits.total.value,
        pagination: {
          page,
          limit,
          pages: Math.ceil(results.hits.total.value / limit)
        }
      };
    } catch (error) {
      logger.error('Error searching marketplace:', error);
      throw new AppError('Failed to search marketplace', 500);
    }
  }

  /**
   * Search blogs
   */
  async searchBlogs(query, filters = {}) {
    try {
      const { category, tag, page = 1, limit = 20 } = filters;
      
      const must = [
        {
          multi_match: {
            query,
            fields: ['title^3', 'excerpt^2', 'content'],
            fuzziness: 'AUTO'
          }
        }
      ];

      const filter = [{ term: { status: 'published' } }];
      if (category) filter.push({ term: { category } });
      if (tag) filter.push({ term: { tags: tag } });

      const from = (page - 1) * limit;

      const results = await elasticsearchClient.search({
        index: 'blogs',
        body: {
          from,
          size: limit,
          query: {
            bool: {
              must,
              filter
            }
          },
          highlight: {
            fields: {
              title: {},
              excerpt: {},
              content: { fragment_size: 200 }
            }
          },
          sort: [
            { '_score': { order: 'desc' } },
            { 'published_at': { order: 'desc' } }
          ]
        }
      });

      return {
        blogs: results.hits.hits.map(hit => ({ 
          id: hit._id, 
          ...hit._source,
          highlights: hit.highlight
        })),
        total: results.hits.total.value,
        pagination: {
          page,
          limit,
          pages: Math.ceil(results.hits.total.value / limit)
        }
      };
    } catch (error) {
      logger.error('Error searching blogs:', error);
      throw new AppError('Failed to search blogs', 500);
    }
  }

  /**
   * Search professors
   */
  async searchProfessors(query, filters = {}) {
    try {
      const { branch_id, page = 1, limit = 20 } = filters;
      
      const must = [
        {
          multi_match: {
            query,
            fields: ['name^2', 'department', 'specialization'],
            fuzziness: 'AUTO'
          }
        }
      ];

      const filter = [];
      if (branch_id) filter.push({ term: { branch_id } });

      const from = (page - 1) * limit;

      const results = await elasticsearchClient.search({
        index: 'professors',
        body: {
          from,
          size: limit,
          query: {
            bool: {
              must,
              filter
            }
          }
        }
      });

      return {
        professors: results.hits.hits.map(hit => ({ id: hit._id, ...hit._source })),
        total: results.hits.total.value,
        pagination: {
          page,
          limit,
          pages: Math.ceil(results.hits.total.value / limit)
        }
      };
    } catch (error) {
      logger.error('Error searching professors:', error);
      throw new AppError('Failed to search professors', 500);
    }
  }

  /**
   * Get search suggestions
   */
  async getSuggestions(query, type = 'all') {
    try {
      let indices = ['notes', 'blogs', 'marketplace', 'professors'];
      if (type !== 'all') indices = [type];

      const results = await elasticsearchClient.search({
        index: indices.join(','),
        body: {
          size: 5,
          _source: ['title', 'name'],
          query: {
            multi_match: {
              query,
              fields: ['title', 'name'],
              type: 'phrase_prefix'
            }
          }
        }
      });

      return results.hits.hits.map(hit => ({
        type: hit._index,
        text: hit._source.title || hit._source.name
      }));
    } catch (error) {
      logger.error('Error getting suggestions:', error);
      throw new AppError('Failed to get suggestions', 500);
    }
  }

  /**
   * Index a document
   */
  async indexDocument(index, id, document) {
    try {
      await elasticsearchClient.index({
        index,
        id,
        body: document
      });
      logger.info(`Document indexed: ${index}/${id}`);
    } catch (error) {
      logger.error(`Error indexing document ${index}/${id}:`, error);
      throw new AppError('Failed to index document', 500);
    }
  }

  /**
   * Update a document
   */
  async updateDocument(index, id, document) {
    try {
      await elasticsearchClient.update({
        index,
        id,
        body: {
          doc: document
        }
      });
      logger.info(`Document updated: ${index}/${id}`);
    } catch (error) {
      logger.error(`Error updating document ${index}/${id}:`, error);
      throw new AppError('Failed to update document', 500);
    }
  }

  /**
   * Delete a document
   */
  async deleteDocument(index, id) {
    try {
      await elasticsearchClient.delete({
        index,
        id
      });
      logger.info(`Document deleted: ${index}/${id}`);
    } catch (error) {
      logger.error(`Error deleting document ${index}/${id}:`, error);
      // Don't throw error if document doesn't exist
      if (error.statusCode !== 404) {
        throw new AppError('Failed to delete document', 500);
      }
    }
  }

  /**
   * Get popular searches
   */
  async getPopularSearches(limit = 10) {
    try {
      // This would typically come from a separate analytics index
      // For now, return empty array
      return [];
    } catch (error) {
      logger.error('Error getting popular searches:', error);
      throw new AppError('Failed to get popular searches', 500);
    }
  }
}

module.exports = new SearchService();
