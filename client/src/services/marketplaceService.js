/**
 * Marketplace Service
 */

import api, { uploadWithProgress } from './api';

const marketplaceService = {
  // Get all listings
  getListings: async (params = {}) => {
    const response = await api.get('/api/marketplace', { params });
    return response.data;
  },

  // Get listing by ID
  getListingById: async (id) => {
    const response = await api.get(`/api/marketplace/${id}`);
    return response.data;
  },

  // Create listing
  createListing: async (data, onProgress) => {
    const response = await uploadWithProgress('/api/marketplace', data, onProgress);
    return response.data;
  },

  // Update listing
  updateListing: async (id, data) => {
    const response = await api.put(`/api/marketplace/${id}`, data);
    return response.data;
  },

  // Delete listing
  deleteListing: async (id) => {
    const response = await api.delete(`/api/marketplace/${id}`);
    return response.data;
  },

  // Mark as sold
  markAsSold: async (id) => {
    const response = await api.post(`/api/marketplace/${id}/sold`);
    return response.data;
  },

  // Express interest
  expressInterest: async (id, message) => {
    const response = await api.post(`/api/marketplace/${id}/interest`, { message });
    return response.data;
  },

  // Get my listings
  getMyListings: async (params = {}) => {
    const response = await api.get('/api/marketplace/my-listings', { params });
    return response.data;
  }
};

export default marketplaceService;
