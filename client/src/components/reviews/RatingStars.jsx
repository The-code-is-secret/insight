/**
 * RatingStars Component
 * Display and input star ratings (1-5)
 */

import { useState } from 'react';
import PropTypes from 'prop-types';
import { IoStar, IoStarOutline, IoStarHalf } from 'react-icons/io5';

export const RatingStars = ({
  rating = 0,
  onChange,
  size = 'md',
  readonly = false,
  showValue = false,
  className = ''
}) => {
  const [hoverRating, setHoverRating] = useState(0);

  const sizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl'
  };

  const sizeClass = sizes[size] || sizes.md;

  const handleClick = (value) => {
    if (!readonly && onChange) {
      onChange(value);
    }
  };

  const handleMouseEnter = (value) => {
    if (!readonly) {
      setHoverRating(value);
    }
  };

  const handleMouseLeave = () => {
    if (!readonly) {
      setHoverRating(0);
    }
  };

  const renderStar = (index) => {
    const value = index + 1;
    const currentRating = hoverRating || rating;
    const isFilled = value <= currentRating;
    const isHalf = value - 0.5 === currentRating;

    return (
      <button
        key={index}
        type="button"
        onClick={() => handleClick(value)}
        onMouseEnter={() => handleMouseEnter(value)}
        onMouseLeave={handleMouseLeave}
        disabled={readonly}
        className={`
          ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}
          transition-transform
          ${sizeClass}
          ${isFilled ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}
        `}
      >
        {isFilled ? (
          <IoStar />
        ) : isHalf ? (
          <IoStarHalf />
        ) : (
          <IoStarOutline />
        )}
      </button>
    );
  };

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <div className="flex items-center">
        {[...Array(5)].map((_, index) => renderStar(index))}
      </div>
      {showValue && (
        <span className="ml-2 text-sm font-medium text-gray-600 dark:text-gray-400">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
};

RatingStars.propTypes = {
  rating: PropTypes.number,
  onChange: PropTypes.func,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
  readonly: PropTypes.bool,
  showValue: PropTypes.bool,
  className: PropTypes.string
};

export default RatingStars;
