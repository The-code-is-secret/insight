/**
 * Authentication Controller
 * 
 * Handles HTTP requests for authentication endpoints.
 */

const authService = require('../services/authService');
const { catchAsync } = require('../utils/errorUtils');
const { HTTP_STATUS } = require('../config/constants');
const logger = require('../config/logger');

/**
 * Register new user
 * POST /api/v1/auth/register
 */
const register = catchAsync(async (req, res) => {
  const { email, password, fullName, rollNumber, branchId, batchYear } = req.body;
  
  const result = await authService.register({
    email,
    password,
    fullName,
    rollNumber,
    branchId,
    batchYear
  });
  
  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: result.message,
    data: result.user
  });
});

/**
 * Verify email with token
 * POST /api/v1/auth/verify-email
 */
const verifyEmail = catchAsync(async (req, res) => {
  const { token } = req.body;
  
  const result = await authService.verifyEmail(token);
  
  // Set refresh token as HTTP-only cookie
  res.cookie('refreshToken', result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Email verified successfully',
    data: {
      user: result.user,
      accessToken: result.accessToken
    }
  });
});

/**
 * Login user
 * POST /api/v1/auth/login
 */
const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  
  const result = await authService.login(email, password);
  
  // Set refresh token as HTTP-only cookie
  res.cookie('refreshToken', result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
  
  logger.logRequest(req, 'info', 'User logged in', { userId: result.user.id });
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Login successful',
    data: {
      user: result.user,
      accessToken: result.accessToken
    }
  });
});

/**
 * Request password reset
 * POST /api/v1/auth/forgot-password
 */
const forgotPassword = catchAsync(async (req, res) => {
  const { email } = req.body;
  
  const result = await authService.forgotPassword(email);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: result.message
  });
});

/**
 * Reset password with token
 * POST /api/v1/auth/reset-password
 */
const resetPassword = catchAsync(async (req, res) => {
  const { token, newPassword } = req.body;
  
  const result = await authService.resetPassword(token, newPassword);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: result.message
  });
});

/**
 * Get current user
 * GET /api/v1/auth/me
 */
const getCurrentUser = catchAsync(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: { user }
  });
});

/**
 * Refresh access token
 * POST /api/v1/auth/refresh-token
 */
const refreshToken = catchAsync(async (req, res) => {
  const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
  
  if (!refreshToken) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: 'No refresh token provided'
    });
  }
  
  const result = await authService.refreshAccessToken(refreshToken);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: result
  });
});

/**
 * Logout user
 * POST /api/v1/auth/logout
 */
const logout = catchAsync(async (req, res) => {
  // Clear refresh token cookie
  res.clearCookie('refreshToken');
  
  logger.logRequest(req, 'info', 'User logged out');
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Logged out successfully'
  });
});

module.exports = {
  register,
  verifyEmail,
  login,
  forgotPassword,
  resetPassword,
  getCurrentUser,
  refreshToken,
  logout
};
