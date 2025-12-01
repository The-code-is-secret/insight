/**
 * File Helper Utilities
 */

import { MAX_FILE_SIZE, MAX_IMAGE_SIZE, ALLOWED_FILE_TYPES, ALLOWED_IMAGE_TYPES } from './constants';

// Get file extension
export const getFileExtension = (filename) => {
  if (!filename) return '';
  return '.' + filename.split('.').pop().toLowerCase();
};

// Get filename without extension
export const getFilenameWithoutExtension = (filename) => {
  if (!filename) return '';
  return filename.substring(0, filename.lastIndexOf('.')) || filename;
};

// Check if file is image
export const isImage = (file) => {
  if (!file) return false;
  const extension = getFileExtension(file.name);
  return ALLOWED_IMAGE_TYPES.includes(extension);
};

// Check if file is PDF
export const isPDF = (file) => {
  if (!file) return false;
  return getFileExtension(file.name) === '.pdf';
};

// Validate file
export const validateFile = (file, options = {}) => {
  const {
    maxSize = MAX_FILE_SIZE,
    allowedTypes = ALLOWED_FILE_TYPES,
    required = false
  } = options;
  
  if (!file) {
    return required ? { valid: false, error: 'File is required' } : { valid: true };
  }
  
  // Check file size
  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File size exceeds ${formatBytes(maxSize)}`
    };
  }
  
  // Check file type
  const extension = getFileExtension(file.name);
  if (!allowedTypes.includes(extension)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed: ${allowedTypes.join(', ')}`
    };
  }
  
  return { valid: true };
};

// Validate image
export const validateImage = (file, options = {}) => {
  return validateFile(file, {
    maxSize: options.maxSize || MAX_IMAGE_SIZE,
    allowedTypes: options.allowedTypes || ALLOWED_IMAGE_TYPES,
    required: options.required
  });
};

// Format bytes
export const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

// Read file as data URL
export const readFileAsDataURL = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// Read file as text
export const readFileAsText = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
};

// Compress image
export const compressImage = async (file, maxWidth = 1920, maxHeight = 1080, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            resolve(new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now()
            }));
          },
          file.type,
          quality
        );
      };
      
      img.onerror = reject;
    };
    
    reader.onerror = reject;
  });
};

// Download file
export const downloadFile = (url, filename) => {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || 'download';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Download blob
export const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  downloadFile(url, filename);
  window.URL.revokeObjectURL(url);
};

// Create thumbnail from video
export const createVideoThumbnail = (file) => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.src = URL.createObjectURL(file);
    
    video.onloadedmetadata = () => {
      video.currentTime = 1; // Seek to 1 second
    };
    
    video.onseeked = () => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(video.src);
        resolve(blob);
      });
    };
    
    video.onerror = reject;
  });
};

// Get file icon class based on extension
export const getFileIcon = (filename) => {
  const extension = getFileExtension(filename);
  
  const iconMap = {
    '.pdf': 'file-pdf',
    '.doc': 'file-word',
    '.docx': 'file-word',
    '.xls': 'file-excel',
    '.xlsx': 'file-excel',
    '.ppt': 'file-powerpoint',
    '.pptx': 'file-powerpoint',
    '.zip': 'file-archive',
    '.rar': 'file-archive',
    '.jpg': 'file-image',
    '.jpeg': 'file-image',
    '.png': 'file-image',
    '.gif': 'file-image',
    '.mp4': 'file-video',
    '.avi': 'file-video',
    '.mp3': 'file-audio',
    '.wav': 'file-audio',
    '.txt': 'file-text',
    '.csv': 'file-csv'
  };
  
  return iconMap[extension] || 'file';
};

// Convert file to base64
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// Convert base64 to blob
export const base64ToBlob = (base64, contentType = '') => {
  const byteCharacters = atob(base64.split(',')[1]);
  const byteArrays = [];
  
  for (let offset = 0; offset < byteCharacters.length; offset += 512) {
    const slice = byteCharacters.slice(offset, offset + 512);
    const byteNumbers = new Array(slice.length);
    
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }
    
    byteArrays.push(new Uint8Array(byteNumbers));
  }
  
  return new Blob(byteArrays, { type: contentType });
};

export default {
  getFileExtension,
  getFilenameWithoutExtension,
  isImage,
  isPDF,
  validateFile,
  validateImage,
  formatBytes,
  readFileAsDataURL,
  readFileAsText,
  compressImage,
  downloadFile,
  downloadBlob,
  createVideoThumbnail,
  getFileIcon,
  fileToBase64,
  base64ToBlob
};
