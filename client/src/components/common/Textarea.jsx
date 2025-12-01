import { forwardRef } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

const Textarea = forwardRef(({ 
  label,
  error,
  helperText,
  fullWidth = false,
  rows = 4,
  maxLength,
  showCount = false,
  className,
  containerClassName,
  ...props 
}, ref) => {
  const baseStyles = 'block w-full rounded-lg border bg-white px-4 py-2.5 text-gray-900 placeholder-gray-400 transition-colors duration-200 focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed resize-y dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 dark:disabled:bg-gray-900';
  
  const states = {
    default: 'border-gray-300 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:focus:border-primary-400',
    error: 'border-red-500 focus:border-red-500 focus:ring-red-500 dark:border-red-400',
  };

  const currentLength = props.value?.length || 0;

  return (
    <div className={clsx(fullWidth ? 'w-full' : '', containerClassName)}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <textarea
        ref={ref}
        rows={rows}
        maxLength={maxLength}
        className={clsx(
          baseStyles,
          error ? states.error : states.default,
          className
        )}
        {...props}
      />
      
      <div className="flex items-center justify-between mt-1.5">
        <div className="flex-1">
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
          
          {helperText && !error && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {helperText}
            </p>
          )}
        </div>
        
        {showCount && maxLength && (
          <p className={clsx(
            'text-sm ml-2',
            currentLength > maxLength * 0.9 ? 'text-orange-600 dark:text-orange-400' : 'text-gray-500 dark:text-gray-400',
            currentLength >= maxLength && 'text-red-600 dark:text-red-400'
          )}>
            {currentLength}/{maxLength}
          </p>
        )}
      </div>
    </div>
  );
});

Textarea.displayName = 'Textarea';

Textarea.propTypes = {
  label: PropTypes.string,
  error: PropTypes.string,
  helperText: PropTypes.string,
  fullWidth: PropTypes.bool,
  rows: PropTypes.number,
  maxLength: PropTypes.number,
  showCount: PropTypes.bool,
  className: PropTypes.string,
  containerClassName: PropTypes.string,
  required: PropTypes.bool,
  value: PropTypes.string,
};

export default Textarea;
