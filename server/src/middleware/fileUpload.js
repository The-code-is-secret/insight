/**
 * File Upload Middleware
 * 
 * Configures Multer for handling file uploads with validation.
 */

const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const { ALLOWED_FILE_TYPES, FILE_SIZE_LIMITS } = require('../config/constants');
const { ValidationError } = require('../utils/errorUtils');

/**
 * Configure storage (memory storage for cloud uploads)
 */
const storage = multer.memoryStorage();

/**
 * File filter function
 */
const createFileFilter = (allowedTypes) => {
  return (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new ValidationError(`Invalid file type. Allowed: ${allowedTypes.join(', ')}`), false);
    }
  };
};

/**
 * Configure Multer for notes upload
 */
const uploadNotes = multer({
  storage,
  limits: {
    fileSize: FILE_SIZE_LIMITS.NOTES
  },
  fileFilter: createFileFilter(ALLOWED_FILE_TYPES.NOTES)
}).single('file');

/**
 * Configure Multer for image upload
 */
const uploadImage = multer({
  storage,
  limits: {
    fileSize: FILE_SIZE_LIMITS.IMAGE
  },
  fileFilter: createFileFilter(ALLOWED_FILE_TYPES.IMAGES)
}).single('image');

/**
 * Configure Multer for multiple images
 */
const uploadImages = (maxCount = 5) => {
  return multer({
    storage,
    limits: {
      fileSize: FILE_SIZE_LIMITS.IMAGE,
      files: maxCount
    },
    fileFilter: createFileFilter(ALLOWED_FILE_TYPES.IMAGES)
  }).array('images', maxCount);
};

/**
 * Configure Multer for book upload
 */
const uploadBook = multer({
  storage,
  limits: {
    fileSize: FILE_SIZE_LIMITS.BOOK
  },
  fileFilter: createFileFilter(ALLOWED_FILE_TYPES.BOOKS)
}).single('file');

/**
 * Configure Multer for PYQ upload
 */
const uploadPYQ = multer({
  storage,
  limits: {
    fileSize: FILE_SIZE_LIMITS.PYQ
  },
  fileFilter: createFileFilter(ALLOWED_FILE_TYPES.DOCUMENTS)
}).single('file');

/**
 * Configure Multer for syllabus upload
 */
const uploadSyllabus = multer({
  storage,
  limits: {
    fileSize: FILE_SIZE_LIMITS.SYLLABUS
  },
  fileFilter: createFileFilter(ALLOWED_FILE_TYPES.DOCUMENTS)
}).single('file');

/**
 * Configure Multer for any document
 */
const uploadDocument = multer({
  storage,
  limits: {
    fileSize: FILE_SIZE_LIMITS.NOTES
  },
  fileFilter: createFileFilter([...ALLOWED_FILE_TYPES.DOCUMENTS, ...ALLOWED_FILE_TYPES.BOOKS])
}).single('file');

/**
 * Handle Multer errors
 */
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size exceeds limit'
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files uploaded'
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected field name'
      });
    }
  }
  next(err);
};

/**
 * Validate uploaded file exists
 */
const requireFile = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded'
    });
  }
  next();
};

/**
 * Validate uploaded files exist (for multiple files)
 */
const requireFiles = (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No files uploaded'
    });
  }
  next();
};

module.exports = {
  uploadNotes,
  uploadImage,
  uploadImages,
  uploadBook,
  uploadPYQ,
  uploadSyllabus,
  uploadDocument,
  handleUploadError,
  requireFile,
  requireFiles
};
