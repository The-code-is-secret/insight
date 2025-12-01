import { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import { IoCloudUploadOutline, IoClose, IoDocumentOutline } from 'react-icons/io5';
import { Button, Progress } from '@components/common';
import { formatFileSize } from '@utils/formatters';
import { validateFile } from '@utils/fileHelpers';

function FileUploader({
  accept,
  maxSize,
  maxFiles = 1,
  onUpload,
  label = 'Upload File',
  helperText,
  error,
}) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [validationError, setValidationError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    
    if (files.length + selectedFiles.length > maxFiles) {
      setValidationError(`Maximum ${maxFiles} file(s) allowed`);
      return;
    }

    // Validate files
    for (const file of selectedFiles) {
      const validation = validateFile(file, maxSize, accept);
      if (!validation.valid) {
        setValidationError(validation.error);
        return;
      }
    }

    setValidationError('');
    setFiles([...files, ...selectedFiles]);
  };

  const handleRemoveFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!onUpload) return;

    setUploading(true);
    setValidationError('');

    try {
      const results = await Promise.all(
        files.map((file, index) => {
          return onUpload(file, (progress) => {
            setUploadProgress((prev) => ({
              ...prev,
              [index]: progress,
            }));
          });
        })
      );

      // Clear files on success
      setFiles([]);
      setUploadProgress({});
    } catch (error) {
      setValidationError(error.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {label}
        </label>
      )}

      {/* Drop Zone */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="relative border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-primary-500 hover:bg-primary-50/50 dark:hover:bg-primary-900/10 transition-colors"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={maxFiles > 1}
          onChange={handleFileSelect}
          className="hidden"
          disabled={uploading}
        />

        <div className="flex flex-col items-center gap-2">
          <IoCloudUploadOutline className="w-12 h-12 text-gray-400" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            <span className="font-medium text-primary-600 dark:text-primary-400">
              Click to upload
            </span>{' '}
            or drag and drop
          </p>
          {helperText && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {helperText}
            </p>
          )}
        </div>
      </div>

      {/* Validation Error */}
      {(validationError || error) && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
          {validationError || error}
        </p>
      )}

      {/* Selected Files */}
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((file, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
            >
              <IoDocumentOutline className="w-8 h-8 text-gray-400 flex-shrink-0" />
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {file.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {formatFileSize(file.size)}
                </p>
                
                {uploadProgress[index] !== undefined && (
                  <Progress
                    value={uploadProgress[index]}
                    size="xs"
                    className="mt-2"
                  />
                )}
              </div>

              {!uploading && (
                <button
                  onClick={() => handleRemoveFile(index)}
                  className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                >
                  <IoClose size={20} />
                </button>
              )}
            </div>
          ))}

          <Button
            onClick={handleUpload}
            loading={uploading}
            fullWidth
            className="mt-4"
          >
            Upload {files.length} {files.length === 1 ? 'File' : 'Files'}
          </Button>
        </div>
      )}
    </div>
  );
}

FileUploader.propTypes = {
  accept: PropTypes.string,
  maxSize: PropTypes.number,
  maxFiles: PropTypes.number,
  onUpload: PropTypes.func.isRequired,
  label: PropTypes.string,
  helperText: PropTypes.string,
  error: PropTypes.string,
};

export default FileUploader;
