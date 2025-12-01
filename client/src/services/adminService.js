/**
 * Admin Service
 */

import api from './api';

const adminService = {
  // Dashboard
  getDashboardStats: async () => {
    const response = await api.get('/api/admin/dashboard');
    return response.data;
  },

  // Users
  getAllUsers: async (params = {}) => {
    const response = await api.get('/api/admin/users', { params });
    return response.data;
  },

  updateUserRole: async (userId, role) => {
    const response = await api.put(`/api/admin/users/${userId}/role`, { role });
    return response.data;
  },

  toggleUserBan: async (userId, reason) => {
    const response = await api.post(`/api/admin/users/${userId}/ban`, { reason });
    return response.data;
  },

  // Approvals
  getPendingApprovals: async (params = {}) => {
    const response = await api.get('/api/admin/approvals', { params });
    return response.data;
  },

  bulkApprove: async (ids, contentType) => {
    const response = await api.post('/api/admin/approvals/bulk', {
      ids,
      content_type: contentType
    });
    return response.data;
  },

  // Reports
  getReportedContent: async (params = {}) => {
    const response = await api.get('/api/admin/reports', { params });
    return response.data;
  },

  handleReport: async (reportId, action, reason) => {
    const response = await api.post(`/api/admin/reports/${reportId}`, {
      action,
      reason
    });
    return response.data;
  },

  // Analytics
  getAnalytics: async (period = 'week') => {
    const response = await api.get('/api/admin/analytics', {
      params: { period }
    });
    return response.data;
  },

  // Activity Logs
  getActivityLogs: async (params = {}) => {
    const response = await api.get('/api/admin/logs', { params });
    return response.data;
  },

  // Announcements
  createAnnouncement: async (data) => {
    const response = await api.post('/api/admin/announcements', data);
    return response.data;
  },

  // Settings
  updateSettings: async (settings) => {
    const response = await api.put('/api/admin/settings', settings);
    return response.data;
  },

  // Export
  exportData: async (dataType, format = 'csv') => {
    const response = await api.get('/api/admin/export', {
      params: { type: dataType, format },
      responseType: 'blob'
    });
    return response.data;
  },

  // System Health
  getSystemHealth: async () => {
    const response = await api.get('/api/admin/health');
    return response.data;
  },

  // Cache
  clearCache: async (cacheType) => {
    const response = await api.post('/api/admin/cache/clear', {
      type: cacheType
    });
    return response.data;
  }
};

export default adminService;
