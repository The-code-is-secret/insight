/**
 * Review Service
 */

import api from './api';

const reviewService = {
  // Professor Reviews
  getProfessorReviews: async (professorId, params = {}) => {
    const response = await api.get(`/api/reviews/professors/${professorId}`, { params });
    return response.data;
  },

  createProfessorReview: async (data) => {
    const response = await api.post('/api/reviews/professors', data);
    return response.data;
  },

  getProfessorStats: async (professorId) => {
    const response = await api.get(`/api/reviews/professors/${professorId}/stats`);
    return response.data;
  },

  getTopRatedProfessors: async (params = {}) => {
    const response = await api.get('/api/reviews/professors/top', { params });
    return response.data;
  },

  // Course Reviews
  getCourseReviews: async (courseId, params = {}) => {
    const response = await api.get(`/api/reviews/courses/${courseId}`, { params });
    return response.data;
  },

  createCourseReview: async (data) => {
    const response = await api.post('/api/reviews/courses', data);
    return response.data;
  },

  getCourseStats: async (courseId) => {
    const response = await api.get(`/api/reviews/courses/${courseId}/stats`);
    return response.data;
  },

  getTopRatedCourses: async (params = {}) => {
    const response = await api.get('/api/reviews/courses/top', { params });
    return response.data;
  },

  // Common
  updateReview: async (id, data) => {
    const response = await api.put(`/api/reviews/${id}`, data);
    return response.data;
  },

  deleteReview: async (id) => {
    const response = await api.delete(`/api/reviews/${id}`);
    return response.data;
  },

  voteHelpful: async (id, helpful) => {
    const response = await api.post(`/api/reviews/${id}/vote`, { helpful });
    return response.data;
  },

  reportReview: async (id, reason) => {
    const response = await api.post(`/api/reviews/${id}/report`, { reason });
    return response.data;
  }
};

export default reviewService;
