/**
 * JWT Configuration and Utility Functions
 * 
 * Provides utilities for generating and verifying JSON Web Tokens
 * for authentication and authorization.
 */

const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

/**
 * JWT Configuration
 */
const config = {
  accessTokenSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',
  refreshTokenSecret: process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-jwt-key',
  accessTokenExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
  refreshTokenExpiry: process.env.JWT_REFRESH_EXPIRY || '7d'
};

/**
 * Generate Access Token
 * @param {Object} payload - User data to encode
 * @param {string} payload.id - User ID
 * @param {string} payload.email - User email
 * @param {string} payload.role - User role
 * @returns {string} JWT access token
 */
const generateAccessToken = (payload) => {
  const sessionId = uuidv4();
  
  return jwt.sign(
    {
      id: payload.id,
      email: payload.email,
      role: payload.role,
      sessionId
    },
    config.accessTokenSecret,
    {
      expiresIn: config.accessTokenExpiry,
      issuer: 'iiitm-insight',
      audience: 'iiitm-insight-users'
    }
  );
};

/**
 * Generate Refresh Token
 * @param {Object} payload - User data to encode
 * @param {string} payload.id - User ID
 * @param {string} deviceInfo - Device information
 * @returns {string} JWT refresh token
 */
const generateRefreshToken = (payload, deviceInfo = '') => {
  const sessionId = uuidv4();
  
  return jwt.sign(
    {
      id: payload.id,
      sessionId,
      deviceInfo
    },
    config.refreshTokenSecret,
    {
      expiresIn: config.refreshTokenExpiry,
      issuer: 'iiitm-insight',
      audience: 'iiitm-insight-users'
    }
  );
};

/**
 * Generate Both Access and Refresh Tokens
 * @param {Object} payload - User data
 * @param {string} deviceInfo - Device information
 * @returns {Object} { accessToken, refreshToken }
 */
const generateTokens = (payload, deviceInfo = '') => {
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload, deviceInfo)
  };
};

/**
 * Verify Access Token
 * @param {string} token - JWT token to verify
 * @returns {Object} Decoded token payload
 * @throws {Error} If token is invalid or expired
 */
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, config.accessTokenSecret, {
      issuer: 'iiitm-insight',
      audience: 'iiitm-insight-users'
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Access token expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid access token');
    }
    throw error;
  }
};

/**
 * Verify Refresh Token
 * @param {string} token - JWT refresh token to verify
 * @returns {Object} Decoded token payload
 * @throws {Error} If token is invalid or expired
 */
const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, config.refreshTokenSecret, {
      issuer: 'iiitm-insight',
      audience: 'iiitm-insight-users'
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Refresh token expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid refresh token');
    }
    throw error;
  }
};

/**
 * Decode Token Without Verification
 * @param {string} token - JWT token to decode
 * @returns {Object|null} Decoded token payload or null if invalid
 */
const decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    return null;
  }
};

/**
 * Generate Email Verification Token
 * @param {string} userId - User ID
 * @returns {string} Verification token
 */
const generateVerificationToken = (userId) => {
  return jwt.sign(
    { id: userId, type: 'email_verification' },
    config.accessTokenSecret,
    { expiresIn: '24h' }
  );
};

/**
 * Generate Password Reset Token
 * @param {string} userId - User ID
 * @returns {string} Reset token
 */
const generatePasswordResetToken = (userId) => {
  return jwt.sign(
    { id: userId, type: 'password_reset' },
    config.accessTokenSecret,
    { expiresIn: '1h' }
  );
};

/**
 * Verify Email Verification Token
 * @param {string} token - Verification token
 * @returns {Object} Decoded payload
 */
const verifyVerificationToken = (token) => {
  try {
    const decoded = jwt.verify(token, config.accessTokenSecret);
    if (decoded.type !== 'email_verification') {
      throw new Error('Invalid token type');
    }
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired verification token');
  }
};

/**
 * Verify Password Reset Token
 * @param {string} token - Reset token
 * @returns {Object} Decoded payload
 */
const verifyPasswordResetToken = (token) => {
  try {
    const decoded = jwt.verify(token, config.accessTokenSecret);
    if (decoded.type !== 'password_reset') {
      throw new Error('Invalid token type');
    }
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired reset token');
  }
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  generateTokens,
  verifyAccessToken,
  verifyRefreshToken,
  decodeToken,
  generateVerificationToken,
  generatePasswordResetToken,
  verifyVerificationToken,
  verifyPasswordResetToken
};
