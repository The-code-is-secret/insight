/**
 * Authentication Routes
 * 
 * Defines all authentication-related endpoints.
 */

const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { validate } = require('../middleware/validation');
const { authenticate } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

/**
 * Validation rules
 */
const registerValidation = [
  body('email')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/).withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/).withMessage('Password must contain at least one number')
    .matches(/[!@#$%^&*]/).withMessage('Password must contain at least one special character'),
  body('fullName')
    .trim()
    .isLength({ min: 2, max: 255 }).withMessage('Name must be between 2 and 255 characters'),
  body('rollNumber')
    .matches(/^20[0-9]{2}[A-Z]{3}[0-9]{3}$/).withMessage('Invalid roll number format (e.g., 2021CSE001)'),
  body('branchId')
    .optional()
    .isInt().withMessage('Invalid branch ID'),
  body('batchYear')
    .isInt({ min: 2000, max: 2100 }).withMessage('Invalid batch year'),
  validate
];

const loginValidation = [
  body('email')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required'),
  validate
];

const forgotPasswordValidation = [
  body('email')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),
  validate
];

const resetPasswordValidation = [
  body('token')
    .notEmpty().withMessage('Reset token is required'),
  body('newPassword')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/).withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/).withMessage('Password must contain at least one number')
    .matches(/[!@#$%^&*]/).withMessage('Password must contain at least one special character'),
  validate
];

const verifyEmailValidation = [
  body('token')
    .notEmpty().withMessage('Verification token is required'),
  validate
];

/**
 * Routes
 */

// Register new user
router.post('/register', authLimiter, registerValidation, authController.register);

// Verify email
router.post('/verify-email', verifyEmailValidation, authController.verifyEmail);

// Login
router.post('/login', authLimiter, loginValidation, authController.login);

// Forgot password
router.post('/forgot-password', authLimiter, forgotPasswordValidation, authController.forgotPassword);

// Reset password
router.post('/reset-password', resetPasswordValidation, authController.resetPassword);

// Get current user (protected)
router.get('/me', authenticate, authController.getCurrentUser);

// Refresh access token
router.post('/refresh-token', authController.refreshToken);

// Logout (protected)
router.post('/logout', authenticate, authController.logout);

module.exports = router;
