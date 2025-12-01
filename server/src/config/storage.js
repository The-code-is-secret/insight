/**
 * Storage Configuration (AWS S3 or Local Storage)
 * 
 * Provides utilities for file upload, download, and management.
 * Supports both AWS S3 (production) and local filesystem (development).
 */

const AWS = require('aws-sdk');
const path = require('path');
const fs = require('fs').promises;
const logger = require('./logger');

const USE_S3 = process.env.USE_S3 === 'true';
const UPLOAD_DIR = path.join(__dirname, '../../uploads');

/**
 * Configure AWS S3
 */
if (USE_S3) {
  AWS.config.update({
    region: process.env.AWS_REGION || 'us-east-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  });
}

const s3 = USE_S3 ? new AWS.S3() : null;
const BUCKET_NAME = process.env.S3_BUCKET;

/**
 * Ensure upload directories exist (for local storage)
 */
const ensureDirectories = async () => {
  if (!USE_S3) {
    const dirs = [
      path.join(UPLOAD_DIR, 'notes'),
      path.join(UPLOAD_DIR, 'books'),
      path.join(UPLOAD_DIR, 'images'),
      path.join(UPLOAD_DIR, 'pyqs'),
      path.join(UPLOAD_DIR, 'syllabi'),
      path.join(UPLOAD_DIR, 'marketplace'),
      path.join(UPLOAD_DIR, 'temp')
    ];

    for (const dir of dirs) {
      try {
        await fs.mkdir(dir, { recursive: true });
      } catch (error) {
        logger.error(`Error creating directory ${dir}:`, error);
      }
    }
  }
};

/**
 * Upload file to S3 or local storage
 * @param {Buffer} fileBuffer - File buffer
 * @param {string} fileName - File name with path
 * @param {string} contentType - MIME type
 * @returns {Promise<string>} File URL
 */
const uploadFile = async (fileBuffer, fileName, contentType) => {
  if (USE_S3) {
    const params = {
      Bucket: BUCKET_NAME,
      Key: fileName,
      Body: fileBuffer,
      ContentType: contentType,
      ACL: 'private'
    };

    try {
      const result = await s3.upload(params).promise();
      return result.Location;
    } catch (error) {
      logger.error('S3 upload error:', error);
      throw new Error('File upload failed');
    }
  } else {
    // Local storage
    const filePath = path.join(UPLOAD_DIR, fileName);
    const dir = path.dirname(filePath);
    
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(filePath, fileBuffer);
    
    return `/uploads/${fileName}`;
  }
};

/**
 * Generate signed URL for file download (S3 only)
 * @param {string} fileKey - S3 object key
 * @param {number} expiresIn - Expiration time in seconds
 * @returns {Promise<string>} Signed URL
 */
const getSignedUrl = async (fileKey, expiresIn = 3600) => {
  if (USE_S3) {
    const params = {
      Bucket: BUCKET_NAME,
      Key: fileKey,
      Expires: expiresIn
    };

    try {
      return await s3.getSignedUrlPromise('getObject', params);
    } catch (error) {
      logger.error('Error generating signed URL:', error);
      throw new Error('Failed to generate download URL');
    }
  } else {
    // For local storage, return the file path
    return `/uploads/${fileKey}`;
  }
};

/**
 * Generate signed URL for file upload (S3 only)
 * @param {string} fileKey - S3 object key
 * @param {string} contentType - MIME type
 * @param {number} expiresIn - Expiration time in seconds
 * @returns {Promise<Object>} { uploadUrl, fileKey }
 */
const getSignedUploadUrl = async (fileKey, contentType, expiresIn = 300) => {
  if (USE_S3) {
    const params = {
      Bucket: BUCKET_NAME,
      Key: fileKey,
      ContentType: contentType,
      Expires: expiresIn,
      ACL: 'private'
    };

    try {
      const uploadUrl = await s3.getSignedUrlPromise('putObject', params);
      return { uploadUrl, fileKey };
    } catch (error) {
      logger.error('Error generating signed upload URL:', error);
      throw new Error('Failed to generate upload URL');
    }
  } else {
    throw new Error('Direct upload URLs not supported for local storage');
  }
};

/**
 * Delete file from S3 or local storage
 * @param {string} fileKey - File key/path
 * @returns {Promise<boolean>}
 */
const deleteFile = async (fileKey) => {
  if (USE_S3) {
    const params = {
      Bucket: BUCKET_NAME,
      Key: fileKey
    };

    try {
      await s3.deleteObject(params).promise();
      return true;
    } catch (error) {
      logger.error('S3 delete error:', error);
      return false;
    }
  } else {
    const filePath = path.join(UPLOAD_DIR, fileKey);
    try {
      await fs.unlink(filePath);
      return true;
    } catch (error) {
      logger.error('Local file delete error:', error);
      return false;
    }
  }
};

/**
 * Check if file exists
 * @param {string} fileKey - File key/path
 * @returns {Promise<boolean>}
 */
const fileExists = async (fileKey) => {
  if (USE_S3) {
    const params = {
      Bucket: BUCKET_NAME,
      Key: fileKey
    };

    try {
      await s3.headObject(params).promise();
      return true;
    } catch (error) {
      return false;
    }
  } else {
    const filePath = path.join(UPLOAD_DIR, fileKey);
    try {
      await fs.access(filePath);
      return true;
    } catch (error) {
      return false;
    }
  }
};

/**
 * Get file metadata
 * @param {string} fileKey - File key/path
 * @returns {Promise<Object>} File metadata
 */
const getFileMetadata = async (fileKey) => {
  if (USE_S3) {
    const params = {
      Bucket: BUCKET_NAME,
      Key: fileKey
    };

    try {
      const metadata = await s3.headObject(params).promise();
      return {
        size: metadata.ContentLength,
        contentType: metadata.ContentType,
        lastModified: metadata.LastModified
      };
    } catch (error) {
      logger.error('Error getting file metadata:', error);
      throw new Error('File not found');
    }
  } else {
    const filePath = path.join(UPLOAD_DIR, fileKey);
    try {
      const stats = await fs.stat(filePath);
      return {
        size: stats.size,
        lastModified: stats.mtime
      };
    } catch (error) {
      throw new Error('File not found');
    }
  }
};

/**
 * Generate unique file name
 * @param {string} originalName - Original file name
 * @param {string} prefix - Prefix for the file
 * @returns {string} Unique file name
 */
const generateFileName = (originalName, prefix = '') => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7);
  const extension = path.extname(originalName);
  const baseName = path.basename(originalName, extension);
  const sanitized = baseName.replace(/[^a-zA-Z0-9]/g, '_');
  
  return `${prefix}${timestamp}_${random}_${sanitized}${extension}`;
};

module.exports = {
  USE_S3,
  ensureDirectories,
  uploadFile,
  getSignedUrl,
  getSignedUploadUrl,
  deleteFile,
  fileExists,
  getFileMetadata,
  generateFileName
};
