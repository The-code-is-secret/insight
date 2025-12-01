/**
 * Blog Service
 */

import api from './api';

const blogService = {
  // Get all blogs
  getBlogs: async (params = {}) => {
    const response = await api.get('/api/blogs', { params });
    return response.data;
  },

  // Get blog by slug
  getBlogBySlug: async (slug) => {
    const response = await api.get(`/api/blogs/${slug}`);
    return response.data;
  },

  // Create blog
  createBlog: async (data) => {
    const response = await api.post('/api/blogs', data);
    return response.data;
  },

  // Update blog
  updateBlog: async (id, data) => {
    const response = await api.put(`/api/blogs/${id}`, data);
    return response.data;
  },

  // Delete blog
  deleteBlog: async (id) => {
    const response = await api.delete(`/api/blogs/${id}`);
    return response.data;
  },

  // Toggle publish
  togglePublish: async (id) => {
    const response = await api.post(`/api/blogs/${id}/publish`);
    return response.data;
  },

  // Like blog
  likeBlog: async (id) => {
    const response = await api.post(`/api/blogs/${id}/like`);
    return response.data;
  },

  // Get comments
  getComments: async (blogId, params = {}) => {
    const response = await api.get(`/api/blogs/${blogId}/comments`, { params });
    return response.data;
  },

  // Add comment
  addComment: async (blogId, content) => {
    const response = await api.post(`/api/blogs/${blogId}/comments`, { content });
    return response.data;
  },

  // Get user blogs
  getUserBlogs: async (userId, params = {}) => {
    const response = await api.get(`/api/blogs/user/${userId}`, { params });
    return response.data;
  },

  // Get trending blogs
  getTrendingBlogs: async (params = {}) => {
    const response = await api.get('/api/blogs/trending', { params });
    return response.data;
  }
};

export default blogService;
