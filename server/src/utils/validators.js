/**
 * Input Validation Utilities
 * 
 * Common validation functions for user inputs.
 */

const { ALLOWED_FILE_TYPES, FILE_SIZE_LIMITS } = require('../config/constants');
const { isValidEmail } = require('./helpers');

/**
 * Validate email format
 * @param {string} email
 * @returns {Object} { valid, message }
 */
const validateEmail = (email) => {
  if (!email) {
    return { valid: false, message: 'Email is required' };
  }
  
  if (!isValidEmail(email)) {
    return { valid: false, message: 'Invalid email format' };
  }
  
  // Check for institutional email if needed
  if (email.endsWith('@iiitm.ac.in')) {
    return { valid: true };
  }
  
  return { valid: true };
};

/**
 * Validate password strength
 * @param {string} password
 * @returns {Object} { valid, message }
 */
const validatePassword = (password) => {
  if (!password) {
    return { valid: false, message: 'Password is required' };
  }
  
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long' };
  }
  
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter' };
  }
  
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one lowercase letter' };
  }
  
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }
  
  if (!/[!@#$%^&*]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one special character (!@#$%^&*)' };
  }
  
  return { valid: true };
};

/**
 * Validate roll number format
 * @param {string} rollNumber
 * @returns {Object} { valid, message }
 */
const validateRollNumber = (rollNumber) => {
  if (!rollNumber) {
    return { valid: false, message: 'Roll number is required' };
  }
  
  // Example format: 2021CSE001, 2022ECE045, etc.
  const rollRegex = /^20[0-9]{2}[A-Z]{3}[0-9]{3}$/;
  
  if (!rollRegex.test(rollNumber)) {
    return { valid: false, message: 'Invalid roll number format (e.g., 2021CSE001)' };
  }
  
  return { valid: true };
};

/**
 * Validate file upload
 * @param {Object} file - Multer file object
 * @param {string} type - File type category (documents, images, etc.)
 * @returns {Object} { valid, message }
 */
const validateFileUpload = (file, type) => {
  if (!file) {
    return { valid: false, message: 'No file uploaded' };
  }
  
  // Check file type
  const allowedTypes = ALLOWED_FILE_TYPES[type.toUpperCase()] || [];
  if (!allowedTypes.includes(file.mimetype)) {
    return { 
      valid: false, 
      message: `Invalid file type. Allowed: ${allowedTypes.join(', ')}` 
    };
  }
  
  // Check file size
  const maxSize = FILE_SIZE_LIMITS[type.toUpperCase()] || FILE_SIZE_LIMITS.NOTES;
  if (file.size > maxSize) {
    return { 
      valid: false, 
      message: `File size exceeds limit of ${Math.round(maxSize / 1048576)}MB` 
    };
  }
  
  return { valid: true };
};

/**
 * Validate URL format
 * @param {string} url
 * @returns {Object} { valid, message }
 */
const validateUrl = (url) => {
  if (!url) {
    return { valid: false, message: 'URL is required' };
  }
  
  try {
    new URL(url);
    return { valid: true };
  } catch (error) {
    return { valid: false, message: 'Invalid URL format' };
  }
};

/**
 * Validate rating value
 * @param {number} rating
 * @param {number} min
 * @param {number} max
 * @returns {Object} { valid, message }
 */
const validateRating = (rating, min = 1, max = 5) => {
  if (rating === undefined || rating === null) {
    return { valid: false, message: 'Rating is required' };
  }
  
  const numRating = Number(rating);
  
  if (isNaN(numRating)) {
    return { valid: false, message: 'Rating must be a number' };
  }
  
  if (numRating < min || numRating > max) {
    return { valid: false, message: `Rating must be between ${min} and ${max}` };
  }
  
  return { valid: true };
};

/**
 * Validate phone number
 * @param {string} phone
 * @returns {Object} { valid, message }
 */
const validatePhone = (phone) => {
  if (!phone) {
    return { valid: true }; // Phone is optional
  }
  
  // Indian phone number format
  const phoneRegex = /^[6-9]\d{9}$/;
  
  if (!phoneRegex.test(phone.replace(/\s|-/g, ''))) {
    return { valid: false, message: 'Invalid phone number format' };
  }
  
  return { valid: true };
};

/**
 * Validate semester number
 * @param {number} semester
 * @returns {Object} { valid, message }
 */
const validateSemester = (semester) => {
  if (!semester) {
    return { valid: false, message: 'Semester is required' };
  }
  
  const sem = Number(semester);
  
  if (isNaN(sem) || sem < 1 || sem > 8) {
    return { valid: false, message: 'Semester must be between 1 and 8' };
  }
  
  return { valid: true };
};

/**
 * Validate batch year
 * @param {number} year
 * @returns {Object} { valid, message }
 */
const validateBatchYear = (year) => {
  if (!year) {
    return { valid: false, message: 'Batch year is required' };
  }
  
  const numYear = Number(year);
  const currentYear = new Date().getFullYear();
  
  if (isNaN(numYear) || numYear < 2000 || numYear > currentYear + 1) {
    return { valid: false, message: 'Invalid batch year' };
  }
  
  return { valid: true };
};

/**
 * Sanitize text input (remove HTML, scripts, etc.)
 * @param {string} text
 * @returns {string} Sanitized text
 */
const sanitizeText = (text) => {
  if (!text) return '';
  
  return text
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
};

/**
 * Validate array of tags
 * @param {Array} tags
 * @param {number} maxTags
 * @returns {Object} { valid, message }
 */
const validateTags = (tags, maxTags = 10) => {
  if (!tags || !Array.isArray(tags)) {
    return { valid: true }; // Tags are optional
  }
  
  if (tags.length > maxTags) {
    return { valid: false, message: `Maximum ${maxTags} tags allowed` };
  }
  
  for (const tag of tags) {
    if (typeof tag !== 'string' || tag.length > 50) {
      return { valid: false, message: 'Invalid tag format' };
    }
  }
  
  return { valid: true };
};

/**
 * Validate price value
 * @param {number} price
 * @returns {Object} { valid, message }
 */
const validatePrice = (price) => {
  if (price === undefined || price === null) {
    return { valid: true }; // Price might be optional
  }
  
  const numPrice = Number(price);
  
  if (isNaN(numPrice) || numPrice < 0) {
    return { valid: false, message: 'Price must be a positive number' };
  }
  
  if (numPrice > 1000000) {
    return { valid: false, message: 'Price exceeds maximum allowed value' };
  }
  
  return { valid: true };
};

module.exports = {
  validateEmail,
  validatePassword,
  validateRollNumber,
  validateFileUpload,
  validateUrl,
  validateRating,
  validatePhone,
  validateSemester,
  validateBatchYear,
  sanitizeText,
  validateTags,
  validatePrice
};
