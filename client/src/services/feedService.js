/**
 * Feed Service
 */

import api, { uploadWithProgress } from './api';

const feedService = {
  // Get feed posts
  getFeed: async (params = {}) => {
    const response = await api.get('/api/feed', { params });
    return response.data;
  },

  // Get post by ID
  getPostById: async (id) => {
    const response = await api.get(`/api/feed/${id}`);
    return response.data;
  },

  // Create post
  createPost: async (data, onProgress) => {
    const response = await uploadWithProgress('/api/feed', data, onProgress);
    return response.data;
  },

  // Update post
  updatePost: async (id, data) => {
    const response = await api.put(`/api/feed/${id}`, data);
    return response.data;
  },

  // Delete post
  deletePost: async (id) => {
    const response = await api.delete(`/api/feed/${id}`);
    return response.data;
  },

  // Toggle like
  toggleLike: async (id) => {
    const response = await api.post(`/api/feed/${id}/like`);
    return response.data;
  },

  // Vote on poll
  voteOnPoll: async (id, optionIndex) => {
    const response = await api.post(`/api/feed/${id}/vote`, { option_index: optionIndex });
    return response.data;
  },

  // Get comments
  getComments: async (postId, params = {}) => {
    const response = await api.get(`/api/feed/${postId}/comments`, { params });
    return response.data;
  },

  // Add comment
  addComment: async (postId, content, parentId = null) => {
    const response = await api.post(`/api/feed/${postId}/comments`, {
      content,
      parent_comment_id: parentId
    });
    return response.data;
  },

  // Delete comment
  deleteComment: async (postId, commentId) => {
    const response = await api.delete(`/api/feed/${postId}/comments/${commentId}`);
    return response.data;
  },

  // Report post
  reportPost: async (id, reason) => {
    const response = await api.post(`/api/feed/${id}/report`, { reason });
    return response.data;
  }
};

export default feedService;
