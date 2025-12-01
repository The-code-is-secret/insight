/**
 * Error Handler Utilities
 */

import toast from 'react-hot-toast';

// Parse API error
export const parseAPIError = (error) => {
  if (error.response) {
    // Server responded with error
    const { data, status } = error.response;
    
    return {
      message: data.message || data.error || 'An error occurred',
      status,
      errors: data.errors || {},
      raw: data
    };
  } else if (error.request) {
    // Request made but no response
    return {
      message: 'Network error. Please check your connection.',
      status: 0,
      errors: {},
      raw: error
    };
  } else {
    // Something else happened
    return {
      message: error.message || 'An unexpected error occurred',
      status: 0,
      errors: {},
      raw: error
    };
  }
};

// Handle API error
export const handleAPIError = (error, showToast = true) => {
  const parsed = parseAPIError(error);
  
  if (showToast) {
    toast.error(parsed.message);
  }
  
  console.error('API Error:', parsed);
  return parsed;
};

// Handle authentication error
export const handleAuthError = (error) => {
  const parsed = parseAPIError(error);
  
  if (parsed.status === 401) {
    toast.error('Session expired. Please login again.');
    // Clear auth data
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    // Redirect to login
    window.location.href = '/login';
  } else if (parsed.status === 403) {
    toast.error('You don\'t have permission to perform this action.');
  } else {
    toast.error(parsed.message);
  }
  
  return parsed;
};

// Handle validation errors
export const handleValidationErrors = (errors) => {
  if (!errors || typeof errors !== 'object') return {};
  
  const formErrors = {};
  
  Object.keys(errors).forEach(field => {
    if (Array.isArray(errors[field])) {
      formErrors[field] = errors[field][0];
    } else {
      formErrors[field] = errors[field];
    }
  });
  
  return formErrors;
};

// Handle file upload error
export const handleFileUploadError = (error) => {
  const parsed = parseAPIError(error);
  
  if (parsed.status === 413) {
    toast.error('File size is too large');
  } else if (parsed.status === 415) {
    toast.error('Invalid file type');
  } else {
    toast.error(parsed.message);
  }
  
  return parsed;
};

// Log error
export const logError = (error, context = {}) => {
  console.error('Error:', error, context);
  
  // In production, send to error tracking service (e.g., Sentry)
  if (import.meta.env.PROD) {
    // window.Sentry?.captureException(error, { extra: context });
  }
};

// Error boundary fallback
export const ErrorFallback = ({ error, resetErrorBoundary }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-4">
          <svg
            className="mx-auto h-16 w-16 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Oops! Something went wrong
        </h1>
        <p className="text-gray-600 mb-6">
          {error?.message || 'An unexpected error occurred'}
        </p>
        <div className="space-y-3">
          <button
            onClick={resetErrorBoundary}
            className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Try Again
          </button>
          <button
            onClick={() => window.location.href = '/'}
            className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            Go to Homepage
          </button>
        </div>
      </div>
    </div>
  );
};

// Get user-friendly error message
export const getUserFriendlyError = (error) => {
  const errorMessages = {
    'Network Error': 'Unable to connect to server. Please check your internet connection.',
    'timeout': 'Request timed out. Please try again.',
    'ECONNABORTED': 'Connection aborted. Please try again.',
    '400': 'Invalid request. Please check your input.',
    '401': 'Authentication required. Please login.',
    '403': 'You don\'t have permission to access this resource.',
    '404': 'Resource not found.',
    '409': 'A conflict occurred. The resource may already exist.',
    '413': 'File size is too large.',
    '415': 'Unsupported file type.',
    '422': 'Validation failed. Please check your input.',
    '429': 'Too many requests. Please try again later.',
    '500': 'Server error. Please try again later.',
    '502': 'Bad gateway. Server is temporarily unavailable.',
    '503': 'Service unavailable. Please try again later.'
  };
  
  const parsed = parseAPIError(error);
  
  if (errorMessages[parsed.status]) {
    return errorMessages[parsed.status];
  }
  
  if (errorMessages[parsed.message]) {
    return errorMessages[parsed.message];
  }
  
  return parsed.message || 'An unexpected error occurred';
};

// Retry with exponential backoff
export const retryWithBackoff = async (fn, maxRetries = 3, baseDelay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      
      const delay = baseDelay * Math.pow(2, i);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

export default {
  parseAPIError,
  handleAPIError,
  handleAuthError,
  handleValidationErrors,
  handleFileUploadError,
  logError,
  ErrorFallback,
  getUserFriendlyError,
  retryWithBackoff
};
