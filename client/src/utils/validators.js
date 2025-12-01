/**
 * Validation Utilities
 */

// Email validation
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Password validation (min 8 chars, 1 uppercase, 1 lowercase, 1 number)
export const isValidPassword = (password) => {
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  return passwordRegex.test(password);
};

export const getPasswordStrength = (password) => {
  if (!password) return { score: 0, text: 'Very Weak', color: 'red' };
  
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z\d]/.test(password)) score++;
  
  const strength = [
    { text: 'Very Weak', color: 'red' },
    { text: 'Weak', color: 'orange' },
    { text: 'Fair', color: 'yellow' },
    { text: 'Good', color: 'blue' },
    { text: 'Strong', color: 'green' }
  ];
  
  return { score, ...strength[Math.min(score, 4)] };
};

// Phone number validation (Indian format)
export const isValidPhone = (phone) => {
  const phoneRegex = /^[6-9]\d{9}$/;
  return phoneRegex.test(phone.replace(/\D/g, ''));
};

// Roll number validation (customize based on institute format)
export const isValidRollNumber = (rollNumber) => {
  // Example: 2021IITM001
  const rollRegex = /^20\d{2}[A-Z]{2,4}\d{3,4}$/i;
  return rollRegex.test(rollNumber);
};

// URL validation
export const isValidURL = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// File size validation
export const isValidFileSize = (file, maxSize) => {
  return file && file.size <= maxSize;
};

// File type validation
export const isValidFileType = (file, allowedTypes) => {
  if (!file) return false;
  const extension = '.' + file.name.split('.').pop().toLowerCase();
  return allowedTypes.includes(extension);
};

// ISBN validation
export const isValidISBN = (isbn) => {
  const isbn10Regex = /^(?:\d{9}X|\d{10})$/;
  const isbn13Regex = /^97[89]\d{10}$/;
  const cleaned = isbn.replace(/[-\s]/g, '');
  return isbn10Regex.test(cleaned) || isbn13Regex.test(cleaned);
};

// Year validation
export const isValidYear = (year, minYear = 1900) => {
  const currentYear = new Date().getFullYear();
  return year >= minYear && year <= currentYear + 10;
};

// Semester validation
export const isValidSemester = (semester) => {
  return semester >= 1 && semester <= 8;
};

// Price validation
export const isValidPrice = (price) => {
  return !isNaN(price) && price >= 0;
};

// Rating validation
export const isValidRating = (rating) => {
  return rating >= 1 && rating <= 5;
};

// Required field validation
export const isRequired = (value) => {
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return value !== null && value !== undefined;
};

// Min length validation
export const minLength = (value, min) => {
  return value && value.length >= min;
};

// Max length validation
export const maxLength = (value, max) => {
  return !value || value.length <= max;
};

// Range validation
export const inRange = (value, min, max) => {
  return value >= min && value <= max;
};

// Alphanumeric validation
export const isAlphanumeric = (value) => {
  return /^[a-zA-Z0-9]+$/.test(value);
};

// Username validation (alphanumeric, underscore, hyphen)
export const isValidUsername = (username) => {
  return /^[a-zA-Z0-9_-]{3,20}$/.test(username);
};

// Sanitize HTML to prevent XSS
export const sanitizeHTML = (html) => {
  const div = document.createElement('div');
  div.textContent = html;
  return div.innerHTML;
};

// Form validation helper
export const validateForm = (values, rules) => {
  const errors = {};
  
  Object.keys(rules).forEach(field => {
    const fieldRules = rules[field];
    const value = values[field];
    
    for (const rule of fieldRules) {
      const { validator, message } = rule;
      if (!validator(value)) {
        errors[field] = message;
        break;
      }
    }
  });
  
  return errors;
};

export default {
  isValidEmail,
  isValidPassword,
  getPasswordStrength,
  isValidPhone,
  isValidRollNumber,
  isValidURL,
  isValidFileSize,
  isValidFileType,
  isValidISBN,
  isValidYear,
  isValidSemester,
  isValidPrice,
  isValidRating,
  isRequired,
  minLength,
  maxLength,
  inRange,
  isAlphanumeric,
  isValidUsername,
  sanitizeHTML,
  validateForm
};
