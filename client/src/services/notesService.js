/**
 * Notes Service
 */

import api, { uploadWithProgress } from './api';

const notesService = {
  // Get all notes
  getNotes: async (params = {}) => {
    const response = await api.get('/api/notes', { params });
    return response.data;
  },

  // Get note by ID
  getNoteById: async (id) => {
    const response = await api.get(`/api/notes/${id}`);
    return response.data;
  },

  // Upload note
  uploadNote: async (data, onProgress) => {
    const response = await uploadWithProgress('/api/notes/upload', data, onProgress);
    return response.data;
  },

  // Update note
  updateNote: async (id, data) => {
    const response = await api.put(`/api/notes/${id}`, data);
    return response.data;
  },

  // Delete note
  deleteNote: async (id) => {
    const response = await api.delete(`/api/notes/${id}`);
    return response.data;
  },

  // Download note
  downloadNote: async (id) => {
    const response = await api.get(`/api/notes/${id}/download`, {
      responseType: 'blob'
    });
    return response.data;
  },

  // Vote on note
  voteNote: async (id, voteType) => {
    const response = await api.post(`/api/notes/${id}/vote`, { vote_type: voteType });
    return response.data;
  },

  // Report note
  reportNote: async (id, reason) => {
    const response = await api.post(`/api/notes/${id}/report`, { reason });
    return response.data;
  },

  // Get my uploads
  getMyUploads: async (params = {}) => {
    const response = await api.get('/api/notes/my-uploads', { params });
    return response.data;
  },

  // Get popular notes
  getPopularNotes: async (params = {}) => {
    const response = await api.get('/api/notes/popular', { params });
    return response.data;
  },

  // Get note statistics
  getNoteStats: async () => {
    const response = await api.get('/api/notes/stats');
    return response.data;
  },

  // Admin: Get pending notes
  getPendingNotes: async (params = {}) => {
    const response = await api.get('/api/notes/admin/pending', { params });
    return response.data;
  },

  // Admin: Approve note
  approveNote: async (id) => {
    const response = await api.post(`/api/notes/admin/${id}/approve`);
    return response.data;
  },

  // Admin: Reject note
  rejectNote: async (id, reason) => {
    const response = await api.post(`/api/notes/admin/${id}/reject`, { reason });
    return response.data;
  }
};

export default notesService;
