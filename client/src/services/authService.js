/**
 * Authentication Service
 */

import api from './api';
import { STORAGE_KEYS } from '@utils/constants';

const authService = {
  // Register new user
  register: async (data) => {
    const response = await api.post('/api/auth/register', data);
    return response.data;
  },

  // Login
  login: async (credentials) => {
    const response = await api.post('/api/auth/login', credentials);
    
    if (response.data.token) {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, response.data.token);
      localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(response.data.user));
    }
    
    return response.data;
  },

  // Logout
  logout: async () => {
    try {
      await api.post('/api/auth/logout');
    } finally {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER_DATA);
    }
  },

  // Verify email
  verifyEmail: async (token) => {
    const response = await api.get(`/api/auth/verify-email/${token}`);
    return response.data;
  },

  // Resend verification email
  resendVerification: async () => {
    const response = await api.post('/api/auth/resend-verification');
    return response.data;
  },

  // Forgot password
  forgotPassword: async (email) => {
    const response = await api.post('/api/auth/forgot-password', { email });
    return response.data;
  },

  // Reset password
  resetPassword: async (token, password) => {
    const response = await api.post('/api/auth/reset-password', {
      token,
      password
    });
    return response.data;
  },

  // Get current user
  getCurrentUser: async () => {
    const response = await api.get('/api/users/me');
    localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(response.data));
    return response.data;
  },

  // Check if authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  // Get stored user data
  getStoredUser: () => {
    const userData = localStorage.getItem(STORAGE_KEYS.USER_DATA);
    return userData ? JSON.parse(userData) : null;
  }
};

export default authService;
