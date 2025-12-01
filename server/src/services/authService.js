/**
 * Authentication Service
 * 
 * Business logic for user authentication and authorization.
 */

const { User } = require('../models/postgres');
const { generateTokens, generateVerificationToken, generatePasswordResetToken } = require('../config/jwt');
const { transporter, emailTemplates } = require('../config/email');
const { AuthenticationError, ConflictError, NotFoundError, ValidationError } = require('../utils/errorUtils');
const logger = require('../config/logger');

/**
 * Register new user
 * @param {Object} userData - User registration data
 * @returns {Promise<Object>} Created user and verification token
 */
const register = async (userData) => {
  try {
    // Check if user already exists
    const existingUser = await User.findOne({
      where: { email: userData.email }
    });
    
    if (existingUser) {
      throw new ConflictError('Email already registered');
    }
    
    // Check if roll number exists
    const existingRoll = await User.findOne({
      where: { roll_number: userData.rollNumber }
    });
    
    if (existingRoll) {
      throw new ConflictError('Roll number already registered');
    }
    
    // Create user
    const user = await User.create({
      email: userData.email,
      password_hash: userData.password,
      full_name: userData.fullName,
      roll_number: userData.rollNumber,
      branch_id: userData.branchId,
      batch_year: userData.batchYear,
      email_verified: false
    });
    
    // Generate verification token
    const verificationToken = generateVerificationToken(user.id);
    
    // Send verification email
    const verificationLink = `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}`;
    const emailContent = emailTemplates.verification(user.full_name, verificationLink);
    
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: user.email,
      subject: emailContent.subject,
      html: emailContent.html
    });
    
    logger.info('User registered successfully', { userId: user.id, email: user.email });
    
    return {
      user: user.getSafeProfile(),
      message: 'Registration successful. Please check your email to verify your account.'
    };
    
  } catch (error) {
    logger.error('Registration error:', error);
    throw error;
  }
};

/**
 * Verify email with token
 * @param {string} token - Verification token
 * @returns {Promise<Object>} User and auth tokens
 */
const verifyEmail = async (token) => {
  try {
    const { verifyVerificationToken } = require('../config/jwt');
    const decoded = verifyVerificationToken(token);
    
    const user = await User.findByPk(decoded.id);
    
    if (!user) {
      throw new NotFoundError('User');
    }
    
    if (user.email_verified) {
      throw new ValidationError('Email already verified');
    }
    
    // Update user
    user.email_verified = true;
    await user.save();
    
    // Generate auth tokens
    const tokens = generateTokens({
      id: user.id,
      email: user.email,
      role: user.role
    });
    
    // Send welcome email
    const emailContent = emailTemplates.welcome(user.full_name);
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: user.email,
      subject: emailContent.subject,
      html: emailContent.html
    }).catch(err => logger.error('Welcome email failed:', err));
    
    logger.info('Email verified successfully', { userId: user.id });
    
    return {
      user: user.getSafeProfile(),
      ...tokens
    };
    
  } catch (error) {
    logger.error('Email verification error:', error);
    throw error;
  }
};

/**
 * Login user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} User and auth tokens
 */
const login = async (email, password) => {
  try {
    // Find user with password
    const user = await User.scope('withPassword').findOne({
      where: { email }
    });
    
    if (!user) {
      throw new AuthenticationError('Invalid email or password');
    }
    
    // Check if user is active
    if (!user.is_active) {
      throw new AuthenticationError('Account is deactivated');
    }
    
    // Verify password
    const isValidPassword = await user.verifyPassword(password);
    
    if (!isValidPassword) {
      throw new AuthenticationError('Invalid email or password');
    }
    
    // Check if email is verified
    if (!user.email_verified) {
      throw new AuthenticationError('Please verify your email first');
    }
    
    // Update last login
    user.last_login_at = new Date();
    await user.save();
    
    // Generate auth tokens
    const tokens = generateTokens({
      id: user.id,
      email: user.email,
      role: user.role
    });
    
    logger.info('User logged in successfully', { userId: user.id });
    
    // Remove password from response
    const safeUser = user.getSafeProfile();
    
    return {
      user: safeUser,
      ...tokens
    };
    
  } catch (error) {
    logger.error('Login error:', error);
    throw error;
  }
};

/**
 * Request password reset
 * @param {string} email - User email
 * @returns {Promise<Object>} Success message
 */
const forgotPassword = async (email) => {
  try {
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      // Don't reveal if user exists
      return { message: 'If an account exists, a password reset link has been sent' };
    }
    
    // Generate reset token
    const resetToken = generatePasswordResetToken(user.id);
    
    // Send reset email
    const resetLink = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
    const emailContent = emailTemplates.passwordReset(user.full_name, resetLink);
    
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: user.email,
      subject: emailContent.subject,
      html: emailContent.html
    });
    
    logger.info('Password reset requested', { userId: user.id });
    
    return { message: 'If an account exists, a password reset link has been sent' };
    
  } catch (error) {
    logger.error('Forgot password error:', error);
    // Don't throw error to prevent user enumeration
    return { message: 'If an account exists, a password reset link has been sent' };
  }
};

/**
 * Reset password with token
 * @param {string} token - Reset token
 * @param {string} newPassword - New password
 * @returns {Promise<Object>} Success message
 */
const resetPassword = async (token, newPassword) => {
  try {
    const { verifyPasswordResetToken } = require('../config/jwt');
    const decoded = verifyPasswordResetToken(token);
    
    const user = await User.findByPk(decoded.id);
    
    if (!user) {
      throw new NotFoundError('User');
    }
    
    // Update password
    user.password_hash = newPassword;
    await user.save();
    
    logger.info('Password reset successfully', { userId: user.id });
    
    return { message: 'Password reset successful' };
    
  } catch (error) {
    logger.error('Reset password error:', error);
    throw error;
  }
};

/**
 * Get current user profile
 * @param {string} userId - User ID
 * @returns {Promise<Object>} User profile
 */
const getCurrentUser = async (userId) => {
  try {
    const user = await User.findByPk(userId, {
      include: [
        {
          association: 'branch',
          attributes: ['id', 'name', 'code']
        }
      ]
    });
    
    if (!user) {
      throw new NotFoundError('User');
    }
    
    return user.getSafeProfile();
    
  } catch (error) {
    logger.error('Get current user error:', error);
    throw error;
  }
};

/**
 * Refresh access token
 * @param {string} refreshToken - Refresh token
 * @returns {Promise<Object>} New access token
 */
const refreshAccessToken = async (refreshToken) => {
  try {
    const { verifyRefreshToken, generateAccessToken } = require('../config/jwt');
    const decoded = verifyRefreshToken(refreshToken);
    
    const user = await User.findByPk(decoded.id);
    
    if (!user || !user.is_active) {
      throw new AuthenticationError('Invalid refresh token');
    }
    
    const accessToken = generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role
    });
    
    return { accessToken };
    
  } catch (error) {
    logger.error('Refresh token error:', error);
    throw new AuthenticationError('Invalid or expired refresh token');
  }
};

module.exports = {
  register,
  verifyEmail,
  login,
  forgotPassword,
  resetPassword,
  getCurrentUser,
  refreshAccessToken
};
