/**
 * ReviewCard Component
 * Display a review with rating, content, and helpful votes
 */

import { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import {
  IoThumbsUpOutline,
  IoThumbsUp,
  IoFlagOutline,
  IoCheckmarkCircle
} from 'react-icons/io5';
import { Avatar } from '@components/common/Avatar';
import { RatingStars } from './RatingStars';
import { formatRelativeTime } from '@utils/formatters';
import { useAuth } from '@hooks/useAuth';
import toast from 'react-hot-toast';

export const ReviewCard = ({ review, onHelpfulClick, onReport }) => {
  const { user } = useAuth();
  const [isHelpful, setIsHelpful] = useState(
    review.helpfulVotes?.includes(user?._id) || false
  );
  const [helpfulCount, setHelpfulCount] = useState(review.helpfulCount || 0);

  const handleHelpful = () => {
    if (!user) {
      toast.error('Please login to vote');
      return;
    }

    setIsHelpful(!isHelpful);
    setHelpfulCount(prev => isHelpful ? prev - 1 : prev + 1);
    
    if (onHelpfulClick) {
      onHelpfulClick(review._id);
    }
  };

  const handleReport = () => {
    if (!user) {
      toast.error('Please login to report');
      return;
    }
    if (onReport) {
      onReport(review);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          <Link to={`/profile/${review.author._id}`}>
            <Avatar
              src={review.author.avatar}
              alt={review.author.name}
              size="md"
            />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <Link
                to={`/profile/${review.author._id}`}
                className="font-semibold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400"
              >
                {review.author.name}
              </Link>
              {review.author.isVerified && (
                <IoCheckmarkCircle className="text-blue-500" title="Verified Student" />
              )}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {review.author.branch} • {review.author.year}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
              {formatRelativeTime(review.createdAt)}
            </p>
          </div>
        </div>

        {/* Rating */}
        <RatingStars rating={review.rating} readonly size="sm" showValue />
      </div>

      {/* Content */}
      <div className="mb-4">
        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
          {review.content}
        </p>
      </div>

      {/* Tags */}
      {review.tags && review.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {review.tags.map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
        {/* Helpful Button */}
        <button
          onClick={handleHelpful}
          className={`
            flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
            ${isHelpful
              ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }
          `}
        >
          {isHelpful ? <IoThumbsUp /> : <IoThumbsUpOutline />}
          <span>Helpful ({helpfulCount})</span>
        </button>

        {/* Report Button */}
        {user && user._id !== review.author._id && (
          <button
            onClick={handleReport}
            className="flex items-center gap-2 px-3 py-1.5 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 text-sm transition-colors"
          >
            <IoFlagOutline />
            <span>Report</span>
          </button>
        )}
      </div>
    </div>
  );
};

ReviewCard.propTypes = {
  review: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    author: PropTypes.shape({
      _id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      avatar: PropTypes.string,
      branch: PropTypes.string,
      year: PropTypes.string,
      isVerified: PropTypes.bool
    }).isRequired,
    rating: PropTypes.number.isRequired,
    content: PropTypes.string.isRequired,
    tags: PropTypes.arrayOf(PropTypes.string),
    helpfulVotes: PropTypes.arrayOf(PropTypes.string),
    helpfulCount: PropTypes.number,
    createdAt: PropTypes.string.isRequired
  }).isRequired,
  onHelpfulClick: PropTypes.func,
  onReport: PropTypes.func
};

export default ReviewCard;
