/**
 * Collaboration Service
 */

import api from './api';

const collaborationService = {
  // Study Groups
  getStudyGroups: async (params = {}) => {
    const response = await api.get('/api/collaboration/study-groups', { params });
    return response.data;
  },

  getStudyGroupById: async (id) => {
    const response = await api.get(`/api/collaboration/study-groups/${id}`);
    return response.data;
  },

  createStudyGroup: async (data) => {
    const response = await api.post('/api/collaboration/study-groups', data);
    return response.data;
  },

  updateStudyGroup: async (id, data) => {
    const response = await api.put(`/api/collaboration/study-groups/${id}`, data);
    return response.data;
  },

  deleteStudyGroup: async (id) => {
    const response = await api.delete(`/api/collaboration/study-groups/${id}`);
    return response.data;
  },

  joinStudyGroup: async (id) => {
    const response = await api.post(`/api/collaboration/study-groups/${id}/join`);
    return response.data;
  },

  leaveStudyGroup: async (id) => {
    const response = await api.post(`/api/collaboration/study-groups/${id}/leave`);
    return response.data;
  },

  handleJoinRequest: async (id, userId, action) => {
    const response = await api.post(`/api/collaboration/study-groups/${id}/requests`, {
      user_id: userId,
      action
    });
    return response.data;
  },

  removeMember: async (id, userId) => {
    const response = await api.delete(`/api/collaboration/study-groups/${id}/members/${userId}`);
    return response.data;
  },

  getMyStudyGroups: async () => {
    const response = await api.get('/api/collaboration/study-groups/my-groups');
    return response.data;
  }
};

export default collaborationService;
