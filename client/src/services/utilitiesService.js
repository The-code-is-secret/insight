/**
 * Utilities Service (Events, Lost & Found, Opportunities)
 */

import api from './api';

const utilitiesService = {
  // Events
  getEvents: async (params = {}) => {
    const response = await api.get('/api/utilities/events', { params });
    return response.data;
  },

  getEventById: async (id) => {
    const response = await api.get(`/api/utilities/events/${id}`);
    return response.data;
  },

  createEvent: async (data) => {
    const response = await api.post('/api/utilities/events', data);
    return response.data;
  },

  updateEvent: async (id, data) => {
    const response = await api.put(`/api/utilities/events/${id}`, data);
    return response.data;
  },

  deleteEvent: async (id) => {
    const response = await api.delete(`/api/utilities/events/${id}`);
    return response.data;
  },

  rsvpEvent: async (id, status) => {
    const response = await api.post(`/api/utilities/events/${id}/rsvp`, { status });
    return response.data;
  },

  // Lost & Found
  getLostFoundItems: async (params = {}) => {
    const response = await api.get('/api/utilities/lost-found', { params });
    return response.data;
  },

  getLostFoundItemById: async (id) => {
    const response = await api.get(`/api/utilities/lost-found/${id}`);
    return response.data;
  },

  reportItem: async (data) => {
    const response = await api.post('/api/utilities/lost-found', data);
    return response.data;
  },

  claimItem: async (id, message) => {
    const response = await api.post(`/api/utilities/lost-found/${id}/claim`, { message });
    return response.data;
  },

  // Opportunities
  getOpportunities: async (params = {}) => {
    const response = await api.get('/api/utilities/opportunities', { params });
    return response.data;
  },

  getOpportunityById: async (id) => {
    const response = await api.get(`/api/utilities/opportunities/${id}`);
    return response.data;
  },

  postOpportunity: async (data) => {
    const response = await api.post('/api/utilities/opportunities', data);
    return response.data;
  },

  updateOpportunity: async (id, data) => {
    const response = await api.put(`/api/utilities/opportunities/${id}`, data);
    return response.data;
  },

  deleteOpportunity: async (id) => {
    const response = await api.delete(`/api/utilities/opportunities/${id}`);
    return response.data;
  },

  saveOpportunity: async (id) => {
    const response = await api.post(`/api/utilities/opportunities/${id}/save`);
    return response.data;
  }
};

export default utilitiesService;
