/**
 * PostCard Component
 * Displays a single feed post with interactions
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  IoHeartOutline,
  IoHeart,
  IoChatbubbleOutline,
  IoShareSocialOutline,
  IoEllipsisVertical,
  IoImageOutline,
  IoPollOutline,
  IoCheckmarkCircle
} from 'react-icons/io5';
import { Avatar } from '@components/common/Avatar';
import { Badge } from '@components/common/Badge';
import { Dropdown } from '@components/common/Dropdown';
import { formatRelativeTime } from '@utils/formatters';

export const PostCard = ({
  post,
  onLike,
  onComment,
  onShare,
  onVote,
  onEdit,
  onDelete,
  onReport,
  showComments = true
}) => {
  const [imageError, setImageError] = useState(false);
  const [selectedPollOption, setSelectedPollOption] = useState(
    post.poll?.userVote !== undefined ? post.poll.userVote : null
  );

  const isOwner = post.isOwner;
  const hasLiked = post.hasLiked || false;
  const hasVoted = post.poll?.hasVoted || false;

  const handlePollVote = (optionIndex) => {
    if (!hasVoted && onVote) {
      setSelectedPollOption(optionIndex);
      onVote(post._id, optionIndex);
    }
  };

  const getPostTypeIcon = () => {
    if (post.poll) return <IoPollOutline className="text-info-500" />;
    if (post.images?.length) return <IoImageOutline className="text-primary-500" />;
    return null;
  };

  const totalPollVotes = post.poll?.options?.reduce((sum, opt) => sum + opt.votes, 0) || 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <Link to={`/profile/${post.author?._id}`}>
            <Avatar
              src={post.author?.avatar}
              name={post.author?.name}
              size="md"
            />
          </Link>
          <div>
            <Link
              to={`/profile/${post.author?._id}`}
              className="font-semibold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400"
            >
              {post.author?.name}
            </Link>
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span>{post.author?.branch}</span>
              <span>•</span>
              <span>{formatRelativeTime(post.createdAt)}</span>
              {post.edited && (
                <>
                  <span>•</span>
                  <span className="text-xs">(edited)</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Actions Dropdown */}
        <Dropdown
          trigger={
            <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
              <IoEllipsisVertical className="text-gray-500" />
            </button>
          }
        >
          {isOwner ? (
            <>
              {onEdit && (
                <Dropdown.Item onClick={() => onEdit(post)}>
                  Edit Post
                </Dropdown.Item>
              )}
              {onDelete && (
                <Dropdown.Item onClick={() => onDelete(post._id)}>
                  Delete Post
                </Dropdown.Item>
              )}
            </>
          ) : (
            <>
              {onReport && (
                <Dropdown.Item onClick={() => onReport(post._id)}>
                  Report Post
                </Dropdown.Item>
              )}
            </>
          )}
        </Dropdown>
      </div>

      {/* Content */}
      <Link to={`/feed/${post._id}`} className="block">
        <div className="mb-3">
          {/* Post Type Badge */}
          {getPostTypeIcon() && (
            <div className="flex items-center gap-2 mb-2">
              {getPostTypeIcon()}
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {post.poll ? 'Poll' : 'Photo'}
              </span>
            </div>
          )}

          {/* Text Content */}
          {post.content && (
            <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
              {post.content}
            </p>
          )}
        </div>
      </Link>

      {/* Images */}
      {post.images && post.images.length > 0 && (
        <div className={`mb-3 grid gap-2 ${
          post.images.length === 1 ? 'grid-cols-1' :
          post.images.length === 2 ? 'grid-cols-2' :
          post.images.length === 3 ? 'grid-cols-3' :
          'grid-cols-2'
        }`}>
          {post.images.slice(0, 4).map((image, index) => (
            <div key={index} className="relative">
              {!imageError ? (
                <img
                  src={image}
                  alt={`Post image ${index + 1}`}
                  className="w-full h-48 object-cover rounded-lg cursor-pointer"
                  onError={() => setImageError(true)}
                  onClick={() => onComment && onComment(post._id)}
                />
              ) : (
                <div className="w-full h-48 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                  <IoImageOutline className="text-4xl text-gray-400" />
                </div>
              )}
              {index === 3 && post.images.length > 4 && (
                <div className="absolute inset-0 bg-black bg-opacity-60 rounded-lg flex items-center justify-center cursor-pointer">
                  <span className="text-white text-2xl font-semibold">
                    +{post.images.length - 4}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Poll */}
      {post.poll && (
        <div className="mb-3 space-y-2">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
            {post.poll.question}
          </h4>
          {post.poll.options.map((option, index) => {
            const percentage = totalPollVotes > 0
              ? Math.round((option.votes / totalPollVotes) * 100)
              : 0;
            const isSelected = selectedPollOption === index;

            return (
              <button
                key={index}
                onClick={() => handlePollVote(index)}
                disabled={hasVoted}
                className={`w-full text-left p-3 rounded-lg border transition-all ${
                  hasVoted
                    ? 'cursor-default'
                    : 'cursor-pointer hover:border-primary-500'
                } ${
                  isSelected
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    {isSelected && hasVoted && (
                      <IoCheckmarkCircle className="text-primary-600 dark:text-primary-400" />
                    )}
                    <span className="text-gray-900 dark:text-white font-medium">
                      {option.text}
                    </span>
                  </div>
                  {hasVoted && (
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {percentage}%
                    </span>
                  )}
                </div>
                {hasVoted && (
                  <div className="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 bg-primary-500 rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                )}
              </button>
            );
          })}
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            {totalPollVotes} vote{totalPollVotes !== 1 ? 's' : ''}
            {post.poll.endsAt && ` • Ends ${formatRelativeTime(post.poll.endsAt)}`}
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-3 pt-3 border-t border-gray-200 dark:border-gray-700">
        {post.likes > 0 && (
          <span>{post.likes} like{post.likes !== 1 ? 's' : ''}</span>
        )}
        {post.comments > 0 && (
          <span>{post.comments} comment{post.comments !== 1 ? 's' : ''}</span>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-1 pt-3 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={() => onLike && onLike(post._id)}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
            hasLiked ? 'text-red-500' : 'text-gray-600 dark:text-gray-400'
          }`}
        >
          {hasLiked ? (
            <IoHeart className="text-xl" />
          ) : (
            <IoHeartOutline className="text-xl" />
          )}
          <span className="font-medium">Like</span>
        </button>

        {showComments && (
          <button
            onClick={() => onComment && onComment(post._id)}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors"
          >
            <IoChatbubbleOutline className="text-xl" />
            <span className="font-medium">Comment</span>
          </button>
        )}

        <button
          onClick={() => onShare && onShare(post._id)}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors"
        >
          <IoShareSocialOutline className="text-xl" />
          <span className="font-medium">Share</span>
        </button>
      </div>
    </div>
  );
};

PostCard.propTypes = {
  post: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    content: PropTypes.string,
    images: PropTypes.arrayOf(PropTypes.string),
    poll: PropTypes.shape({
      question: PropTypes.string,
      options: PropTypes.arrayOf(
        PropTypes.shape({
          text: PropTypes.string,
          votes: PropTypes.number
        })
      ),
      endsAt: PropTypes.string,
      hasVoted: PropTypes.bool,
      userVote: PropTypes.number
    }),
    author: PropTypes.shape({
      _id: PropTypes.string,
      name: PropTypes.string,
      avatar: PropTypes.string,
      branch: PropTypes.string
    }),
    likes: PropTypes.number,
    comments: PropTypes.number,
    hasLiked: PropTypes.bool,
    isOwner: PropTypes.bool,
    edited: PropTypes.bool,
    createdAt: PropTypes.string.isRequired
  }).isRequired,
  onLike: PropTypes.func,
  onComment: PropTypes.func,
  onShare: PropTypes.func,
  onVote: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  onReport: PropTypes.func,
  showComments: PropTypes.bool
};

export default PostCard;
