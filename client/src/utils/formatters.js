/**
 * Formatting Utilities
 */

// Format number with commas
export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0';
  return num.toLocaleString('en-IN');
};

// Format currency (Indian Rupees)
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0
  }).format(amount);
};

// Format file size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

// Format compact number (1.2K, 1.5M etc)
export const formatCompactNumber = (num) => {
  if (num < 1000) return num.toString();
  if (num < 1000000) return (num / 1000).toFixed(1) + 'K';
  return (num / 1000000).toFixed(1) + 'M';
};

// Format percentage
export const formatPercentage = (value, decimals = 0) => {
  return `${value.toFixed(decimals)}%`;
};

// Truncate text
export const truncateText = (text, maxLength, suffix = '...') => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + suffix;
};

// Format phone number (Indian format)
export const formatPhone = (phone) => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `+91 ${cleaned.substring(0, 5)} ${cleaned.substring(5)}`;
  }
  return phone;
};

// Capitalize first letter
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

// Title case
export const titleCase = (str) => {
  if (!str) return '';
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

// Slugify text
export const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
};

// Extract initials
export const getInitials = (name) => {
  if (!name) return '';
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

// Format duration (seconds to readable)
export const formatDuration = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
};

// Format rating (e.g., 4.5/5)
export const formatRating = (rating, maxRating = 5) => {
  return `${rating.toFixed(1)}/${maxRating}`;
};

// Format semester
export const formatSemester = (semester) => {
  const suffixes = ['th', 'st', 'nd', 'rd'];
  const v = semester % 100;
  return semester + (suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]) + ' Semester';
};

// Format year range
export const formatYearRange = (startYear, endYear) => {
  if (!endYear) return startYear.toString();
  return `${startYear}-${endYear.toString().slice(-2)}`;
};

// Mask email
export const maskEmail = (email) => {
  if (!email) return '';
  const [name, domain] = email.split('@');
  if (name.length <= 2) return email;
  const maskedName = name.charAt(0) + '*'.repeat(name.length - 2) + name.charAt(name.length - 1);
  return `${maskedName}@${domain}`;
};

// Mask phone
export const maskPhone = (phone) => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length !== 10) return phone;
  return `******${cleaned.slice(-4)}`;
};

// Format enum value (snake_case to Title Case)
export const formatEnumValue = (value) => {
  if (!value) return '';
  return value
    .split('_')
    .map(word => capitalize(word))
    .join(' ');
};

// Format array to comma-separated string
export const formatList = (array, conjunction = 'and') => {
  if (!array || array.length === 0) return '';
  if (array.length === 1) return array[0];
  if (array.length === 2) return `${array[0]} ${conjunction} ${array[1]}`;
  
  const last = array[array.length - 1];
  const rest = array.slice(0, -1);
  return `${rest.join(', ')}, ${conjunction} ${last}`;
};

// Format reading time
export const formatReadingTime = (wordCount) => {
  const wordsPerMinute = 200;
  const minutes = Math.ceil(wordCount / wordsPerMinute);
  return `${minutes} min read`;
};

// Highlight search term in text
export const highlightText = (text, searchTerm) => {
  if (!searchTerm) return text;
  const regex = new RegExp(`(${searchTerm})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
};

// Format GPA
export const formatGPA = (gpa) => {
  return gpa.toFixed(2);
};

// Format attendance percentage
export const formatAttendance = (present, total) => {
  if (total === 0) return '0%';
  const percentage = (present / total) * 100;
  return `${percentage.toFixed(1)}% (${present}/${total})`;
};

export default {
  formatNumber,
  formatCurrency,
  formatFileSize,
  formatCompactNumber,
  formatPercentage,
  truncateText,
  formatPhone,
  capitalize,
  titleCase,
  slugify,
  getInitials,
  formatDuration,
  formatRating,
  formatSemester,
  formatYearRange,
  maskEmail,
  maskPhone,
  formatEnumValue,
  formatList,
  formatReadingTime,
  highlightText,
  formatGPA,
  formatAttendance
};
