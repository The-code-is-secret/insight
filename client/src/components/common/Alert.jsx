import PropTypes from 'prop-types';
import clsx from 'clsx';
import { IoClose } from 'react-icons/io5';

function Alert({ 
  variant = 'info',
  title,
  children,
  icon: Icon,
  onClose,
  className 
}) {
  const variants = {
    info: {
      container: 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800',
      icon: 'text-blue-600 dark:text-blue-400',
      title: 'text-blue-800 dark:text-blue-300',
      text: 'text-blue-700 dark:text-blue-400',
    },
    success: {
      container: 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800',
      icon: 'text-green-600 dark:text-green-400',
      title: 'text-green-800 dark:text-green-300',
      text: 'text-green-700 dark:text-green-400',
    },
    warning: {
      container: 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800',
      icon: 'text-yellow-600 dark:text-yellow-400',
      title: 'text-yellow-800 dark:text-yellow-300',
      text: 'text-yellow-700 dark:text-yellow-400',
    },
    danger: {
      container: 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800',
      icon: 'text-red-600 dark:text-red-400',
      title: 'text-red-800 dark:text-red-300',
      text: 'text-red-700 dark:text-red-400',
    },
  };

  const styles = variants[variant];

  return (
    <div
      className={clsx(
        'relative rounded-lg border p-4',
        styles.container,
        className
      )}
    >
      <div className="flex items-start gap-3">
        {Icon && (
          <div className={clsx('flex-shrink-0', styles.icon)}>
            <Icon className="w-5 h-5" />
          </div>
        )}
        
        <div className="flex-1">
          {title && (
            <h5 className={clsx('font-semibold mb-1', styles.title)}>
              {title}
            </h5>
          )}
          
          {children && (
            <div className={clsx('text-sm', styles.text)}>
              {children}
            </div>
          )}
        </div>
        
        {onClose && (
          <button
            onClick={onClose}
            className={clsx(
              'flex-shrink-0 hover:opacity-70 transition-opacity',
              styles.icon
            )}
            aria-label="Close alert"
          >
            <IoClose className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}

Alert.propTypes = {
  variant: PropTypes.oneOf(['info', 'success', 'warning', 'danger']),
  title: PropTypes.string,
  children: PropTypes.node,
  icon: PropTypes.elementType,
  onClose: PropTypes.func,
  className: PropTypes.string,
};

export default Alert;
