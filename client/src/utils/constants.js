/**
 * Application Constants
 */

// API Endpoints
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

// File Upload Limits
export const MAX_FILE_SIZE = parseInt(import.meta.env.VITE_MAX_FILE_SIZE) || 52428800; // 50MB
export const MAX_IMAGE_SIZE = parseInt(import.meta.env.VITE_MAX_IMAGE_SIZE) || 5242880; // 5MB

export const ALLOWED_FILE_TYPES = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.txt'];
export const ALLOWED_IMAGE_TYPES = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];

// Pagination
export const ITEMS_PER_PAGE = parseInt(import.meta.env.VITE_ITEMS_PER_PAGE) || 20;

// Cache Duration
export const CACHE_DURATION = parseInt(import.meta.env.VITE_CACHE_DURATION) || 300000; // 5 minutes

// User Roles
export const USER_ROLES = {
  STUDENT: 'student',
  ADMIN: 'admin',
  MODERATOR: 'moderator',
  SUPER_ADMIN: 'super_admin'
};

// Approval Status
export const APPROVAL_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected'
};

// Note Types
export const NOTE_TYPES = {
  HANDWRITTEN: 'handwritten',
  TYPED: 'typed',
  BOOK: 'book',
  SLIDES: 'slides',
  OTHER: 'other'
};

// Exam Types
export const EXAM_TYPES = {
  ASSESSMENT1: 'assessment1',
  ASSESSMENT2: 'assessment2',
  ASSESSMENT3: 'assessment3',
  FINAL_EXAM: 'final_exam'
};

// Marketplace Categories
export const MARKETPLACE_CATEGORIES = {
  BOOKS: 'books',
  ELECTRONICS: 'electronics',
  STATIONERY: 'stationery',
  CLOTHING: 'clothing',
  FURNITURE: 'furniture',
  SPORTS: 'sports',
  OTHER: 'other'
};

// Item Conditions
export const ITEM_CONDITIONS = {
  NEW: 'new',
  LIKE_NEW: 'like_new',
  GOOD: 'good',
  FAIR: 'fair',
  POOR: 'poor'
};

// Post Types
export const POST_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  POLL: 'poll',
  ANNOUNCEMENT: 'announcement'
};

// Blog Status
export const BLOG_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived'
};

// Event Status
export const EVENT_STATUS = {
  UPCOMING: 'upcoming',
  ONGOING: 'ongoing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

// Lost & Found Types
export const LOST_FOUND_TYPES = {
  LOST: 'lost',
  FOUND: 'found'
};

// Opportunity Types
export const OPPORTUNITY_TYPES = {
  INTERNSHIP: 'internship',
  JOB: 'job',
  COMPETITION: 'competition',
  WORKSHOP: 'workshop',
  SCHOLARSHIP: 'scholarship'
};

// Notification Types
export const NOTIFICATION_TYPES = {
  NOTE_APPROVED: 'note_approved',
  NOTE_REJECTED: 'note_rejected',
  NEW_FOLLOWER: 'new_follower',
  POST_LIKED: 'post_liked',
  POST_COMMENTED: 'post_commented',
  LISTING_INTEREST: 'listing_interest',
  REVIEW_RESPONSE: 'review_response',
  GROUP_INVITATION: 'group_invitation',
  EVENT_REMINDER: 'event_reminder',
  SYSTEM: 'system'
};

// Study Group Privacy
export const GROUP_PRIVACY = {
  PUBLIC: 'public',
  PRIVATE: 'private',
  INVITE_ONLY: 'invite_only'
};

// Subject Codes (Example - Update based on actual institute subjects)
export const SUBJECT_CODES = {
  CSE: 'Computer Science',
  ECE: 'Electronics',
  MATH: 'Mathematics',
  PHY: 'Physics',
  CHEM: 'Chemistry',
  MGT: 'Management',
  COM: 'Communication'
};

// Subjects (Comprehensive list for notes)
export const SUBJECTS = {
  // Computer Science
  DATA_STRUCTURES: 'Data Structures',
  ALGORITHMS: 'Algorithms',
  DATABASE_MANAGEMENT: 'Database Management',
  OPERATING_SYSTEMS: 'Operating Systems',
  COMPUTER_NETWORKS: 'Computer Networks',
  SOFTWARE_ENGINEERING: 'Software Engineering',
  WEB_DEVELOPMENT: 'Web Development',
  MACHINE_LEARNING: 'Machine Learning',
  ARTIFICIAL_INTELLIGENCE: 'Artificial Intelligence',
  COMPUTER_ARCHITECTURE: 'Computer Architecture',
  COMPILER_DESIGN: 'Compiler Design',
  THEORY_OF_COMPUTATION: 'Theory of Computation',
  
  // Electronics
  DIGITAL_ELECTRONICS: 'Digital Electronics',
  ANALOG_ELECTRONICS: 'Analog Electronics',
  MICROPROCESSORS: 'Microprocessors',
  SIGNALS_AND_SYSTEMS: 'Signals and Systems',
  COMMUNICATION_SYSTEMS: 'Communication Systems',
  VLSI_DESIGN: 'VLSI Design',
  EMBEDDED_SYSTEMS: 'Embedded Systems',
  
  // Core Sciences
  MATHEMATICS: 'Mathematics',
  CALCULUS: 'Calculus',
  LINEAR_ALGEBRA: 'Linear Algebra',
  DIFFERENTIAL_EQUATIONS: 'Differential Equations',
  PROBABILITY_AND_STATISTICS: 'Probability and Statistics',
  DISCRETE_MATHEMATICS: 'Discrete Mathematics',
  PHYSICS: 'Physics',
  CHEMISTRY: 'Chemistry',
  
  // Management & Others
  MANAGEMENT: 'Management',
  ECONOMICS: 'Economics',
  COMMUNICATION_SKILLS: 'Communication Skills',
  TECHNICAL_WRITING: 'Technical Writing',
  
  // General
  OTHER: 'Other'
};

// Years
export const YEARS = {
  FIRST: '1st Year',
  SECOND: '2nd Year',
  THIRD: '3rd Year',
  FOURTH: '4th Year'
};

// Semesters
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

// Branches
export const BRANCHES = {
  CSE: 'Computer Science & Engineering',
  IT: 'Information Technology',
  ECE: 'Electronics & Communication',
  EEE: 'Electrical & Electronics'
};

// Date Formats
export const DATE_FORMATS = {
  FULL: 'PPP',
  SHORT: 'dd/MM/yyyy',
  TIME: 'h:mm a',
  DATETIME: 'dd/MM/yyyy h:mm a',
  RELATIVE: 'relative'
};

// Reputation Thresholds
export const REPUTATION_LEVELS = [
  { name: 'Newbie', min: 0, max: 49, color: 'gray' },
  { name: 'Contributor', min: 50, max: 99, color: 'green' },
  { name: 'Regular', min: 100, max: 249, color: 'blue' },
  { name: 'Expert', min: 250, max: 499, color: 'purple' },
  { name: 'Master', min: 500, max: 999, color: 'orange' },
  { name: 'Legend', min: 1000, max: Infinity, color: 'red' }
];

// Toast Durations
export const TOAST_DURATION = {
  SHORT: 2000,
  MEDIUM: 4000,
  LONG: 6000
};

// Breakpoints (matching Tailwind)
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536
};

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  THEME: 'theme',
  PREFERENCES: 'preferences',
  RECENT_SEARCHES: 'recent_searches'
};

// WebSocket Events
export const SOCKET_EVENTS = {
  // Chat
  CHAT_JOIN: 'chat:join',
  CHAT_LEAVE: 'chat:leave',
  CHAT_MESSAGE: 'chat:message',
  CHAT_TYPING: 'chat:typing',
  
  // Notifications
  NOTIFICATION_NEW: 'notification:new',
  NOTIFICATIONS_SUBSCRIBE: 'notifications:subscribe',
  
  // Presence
  USER_ONLINE: 'user:online',
  USER_OFFLINE: 'user:offline',
  PRESENCE_STATUS: 'presence:status'
};

export default {
  API_BASE_URL,
  SOCKET_URL,
  MAX_FILE_SIZE,
  MAX_IMAGE_SIZE,
  ITEMS_PER_PAGE,
  USER_ROLES,
  APPROVAL_STATUS,
  NOTE_TYPES,
  MARKETPLACE_CATEGORIES,
  NOTIFICATION_TYPES,
  DATE_FORMATS,
  STORAGE_KEYS,
  SOCKET_EVENTS
};
