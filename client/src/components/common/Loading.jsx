import PropTypes from 'prop-types';
import clsx from 'clsx';

function Spinner({ size = 'md', className }) {
  const sizes = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12',
  };

  return (
    <svg
      className={clsx(
        'animate-spin text-primary-600 dark:text-primary-400',
        sizes[size],
        className
      )}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

Spinner.propTypes = {
  size: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl']),
  className: PropTypes.string,
};

function Loading({ 
  fullScreen = false, 
  size = 'md',
  text,
  className 
}) {
  const content = (
    <div className={clsx(
      'flex flex-col items-center justify-center gap-3',
      className
    )}>
      <Spinner size={size} />
      {text && (
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
}

Loading.propTypes = {
  fullScreen: PropTypes.bool,
  size: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl']),
  text: PropTypes.string,
  className: PropTypes.string,
};

function Skeleton({ 
  width,
  height,
  circle = false,
  count = 1,
  className 
}) {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={clsx(
            'animate-pulse bg-gray-200 dark:bg-gray-700',
            circle ? 'rounded-full' : 'rounded',
            className
          )}
          style={{ width, height }}
        />
      ))}
    </>
  );
}

Skeleton.propTypes = {
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  circle: PropTypes.bool,
  count: PropTypes.number,
  className: PropTypes.string,
};

function SkeletonText({ lines = 3, className }) {
  return (
    <div className={clsx('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          height="1rem"
          width={index === lines - 1 ? '70%' : '100%'}
        />
      ))}
    </div>
  );
}

SkeletonText.propTypes = {
  lines: PropTypes.number,
  className: PropTypes.string,
};

function SkeletonCard({ className }) {
  return (
    <div className={clsx('p-4 border border-gray-200 rounded-lg dark:border-gray-700', className)}>
      <div className="flex items-start gap-4">
        <Skeleton circle width="3rem" height="3rem" />
        <div className="flex-1 space-y-2">
          <Skeleton height="1rem" width="60%" />
          <Skeleton height="0.75rem" width="100%" />
          <Skeleton height="0.75rem" width="80%" />
        </div>
      </div>
    </div>
  );
}

SkeletonCard.propTypes = {
  className: PropTypes.string,
};

Loading.Spinner = Spinner;
Loading.Skeleton = Skeleton;
Loading.SkeletonText = SkeletonText;
Loading.SkeletonCard = SkeletonCard;

export default Loading;
