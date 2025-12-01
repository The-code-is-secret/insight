/**
 * Search Service
 */

import api from './api';

const searchService = {
  // Global search
  globalSearch: async (query, params = {}) => {
    const response = await api.get('/api/search', {
      params: { q: query, ...params }
    });
    return response.data;
  },

  // Search notes
  searchNotes: async (query, params = {}) => {
    const response = await api.get('/api/search/notes', {
      params: { q: query, ...params }
    });
    return response.data;
  },

  // Search PYQs
  searchPyqs: async (query, params = {}) => {
    const response = await api.get('/api/search/pyqs', {
      params: { q: query, ...params }
    });
    return response.data;
  },

  // Search professors
  searchProfessors: async (query, params = {}) => {
    const response = await api.get('/api/search/professors', {
      params: { q: query, ...params }
    });
    return response.data;
  },

  // Search courses
  searchCourses: async (query, params = {}) => {
    const response = await api.get('/api/search/courses', {
      params: { q: query, ...params }
    });
    return response.data;
  },

  // Search blogs
  searchBlogs: async (query, params = {}) => {
    const response = await api.get('/api/search/blogs', {
      params: { q: query, ...params }
    });
    return response.data;
  },

  // Get suggestions
  getSuggestions: async (query) => {
    const response = await api.get('/api/search/suggestions', {
      params: { q: query }
    });
    return response.data;
  },

  // Get trending searches
  getTrendingSearches: async () => {
    const response = await api.get('/api/search/trending');
    return response.data;
  },

  // Get popular tags
  getPopularTags: async () => {
    const response = await api.get('/api/search/tags');
    return response.data;
  }
};

export default searchService;
