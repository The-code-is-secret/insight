/**
 * Storage Service
 * 
 * Handles file uploads and management for local/cloud storage.
 */

const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class StorageService {
  constructor() {
    this.uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads');
    this.baseUrl = process.env.APP_URL || 'http://localhost:5000';
  }

  /**
   * Initialize storage directories
   */
  async init() {
    const dirs = ['profiles', 'notes', 'pyqs', 'syllabus', 'marketplace', 'feed', 'blogs', 'lost-found'];
    
    for (const dir of dirs) {
      const dirPath = path.join(this.uploadDir, dir);
      await fs.mkdir(dirPath, { recursive: true });
    }
  }

  /**
   * Upload file
   */
  async uploadFile(file, category = 'misc') {
    const filename = `${uuidv4()}${path.extname(file.originalname)}`;
    const filepath = path.join(this.uploadDir, category, filename);
    
    await fs.writeFile(filepath, file.buffer);
    
    return `${this.baseUrl}/uploads/${category}/${filename}`;
  }

  /**
   * Upload image
   */
  async uploadImage(file, category = 'images') {
    // TODO: Add image processing/optimization
    return await this.uploadFile(file, category);
  }

  /**
   * Upload multiple files
   */
  async uploadMultiple(files, category = 'misc') {
    const uploads = await Promise.all(
      files.map(file => this.uploadFile(file, category))
    );
    return uploads;
  }

  /**
   * Delete file
   */
  async deleteFile(fileUrl) {
    try {
      const filepath = this.getLocalPath(fileUrl);
      await fs.unlink(filepath);
      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  }

  /**
   * Get file path from URL
   */
  getFilePath(fileUrl) {
    return this.getLocalPath(fileUrl);
  }

  /**
   * Get local file path
   */
  getLocalPath(fileUrl) {
    const urlPath = fileUrl.replace(this.baseUrl, '');
    return path.join(__dirname, '../..', urlPath);
  }

  /**
   * Check if file exists
   */
  async fileExists(fileUrl) {
    try {
      const filepath = this.getLocalPath(fileUrl);
      await fs.access(filepath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get file size
   */
  async getFileSize(fileUrl) {
    const filepath = this.getLocalPath(fileUrl);
    const stats = await fs.stat(filepath);
    return stats.size;
  }
}

module.exports = new StorageService();
