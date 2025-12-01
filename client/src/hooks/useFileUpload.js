/**
 * useFileUpload Hook
 * Handle file uploads with progress
 */

import { useState, useCallback } from 'react';
import { validateFile } from '@utils/fileHelpers';
import toast from 'react-hot-toast';

export const useFileUpload = (uploadFunction, options = {}) => {
  const {
    maxSize,
    allowedTypes,
    onSuccess,
    onError
  } = options;

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);

  // Upload file
  const upload = useCallback(async (file, additionalData = {}) => {
    // Validate file
    const validation = validateFile(file, { maxSize, allowedTypes });
    
    if (!validation.valid) {
      setError(validation.error);
      toast.error(validation.error);
      if (onError) onError(new Error(validation.error));
      return null;
    }

    try {
      setUploading(true);
      setProgress(0);
      setError(null);

      const data = {
        file,
        ...additionalData
      };

      const result = await uploadFunction(data, (progressPercent) => {
        setProgress(progressPercent);
      });

      setUploadedFile(result);
      setProgress(100);
      toast.success('File uploaded successfully!');
      
      if (onSuccess) onSuccess(result);
      
      return result;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Upload failed';
      setError(errorMessage);
      toast.error(errorMessage);
      
      if (onError) onError(err);
      
      return null;
    } finally {
      setUploading(false);
    }
  }, [uploadFunction, maxSize, allowedTypes, onSuccess, onError]);

  // Upload multiple files
  const uploadMultiple = useCallback(async (files, additionalData = {}) => {
    const results = [];
    
    for (let i = 0; i < files.length; i++) {
      const result = await upload(files[i], additionalData);
      if (result) {
        results.push(result);
      }
    }
    
    return results;
  }, [upload]);

  // Reset state
  const reset = useCallback(() => {
    setUploading(false);
    setProgress(0);
    setError(null);
    setUploadedFile(null);
  }, []);

  return {
    upload,
    uploadMultiple,
    uploading,
    progress,
    error,
    uploadedFile,
    reset
  };
};

export default useFileUpload;
