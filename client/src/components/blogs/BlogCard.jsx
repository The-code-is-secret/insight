/**
 * BlogCard Component
 * Displays a blog post preview card
 */

import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  IoTimeOutline,
  IoEyeOutline,
  IoHeartOutline,
  IoHeart,
  IoChatbubbleOutline,
  IoBookmarkOutline
} from 'react-icons/io5';
import { Avatar } from '@components/common/Avatar';
import { Badge } from '@components/common/Badge';
import { formatRelativeTime } from '@utils/formatters';

export const BlogCard = ({ blog, onLike, variant = 'default' }) => {
  const hasLiked = blog.hasLiked || false;

  // Compact variant for sidebar
  if (variant === 'compact') {
    return (
      <Link
        to={`/blogs/${blog.slug}`}
        className="block p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
      >
        <h4 className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-2 mb-2">
          {blog.title}
        </h4>
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>{formatRelativeTime(blog.publishedAt || blog.createdAt)}</span>
          <span className="flex items-center gap-1">
            <IoEyeOutline />
            {blog.views || 0}
          </span>
        </div>
      </Link>
    );
  }

  // Default card variant
  return (
    <article className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow">
      {/* Featured Image */}
      {blog.coverImage && (
        <Link to={`/blogs/${blog.slug}`} className="block">
          <div className="relative h-48 bg-gray-100 dark:bg-gray-700">
            <img
              src={blog.coverImage}
              alt={blog.title}
              className="w-full h-full object-cover"
            />
            {blog.status === 'draft' && (
              <div className="absolute top-2 right-2">
                <Badge variant="warning">Draft</Badge>
              </div>
            )}
          </div>
        </Link>
      )}

      <div className="p-4">
        {/* Tags */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {blog.tags.slice(0, 3).map((tag, index) => (
              <Badge key={index} variant="secondary" size="sm">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Title */}
        <Link to={`/blogs/${blog.slug}`}>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 line-clamp-2 mb-2">
            {blog.title}
          </h3>
        </Link>

        {/* Excerpt */}
        {blog.excerpt && (
          <p className="text-gray-600 dark:text-gray-400 line-clamp-3 mb-4">
            {blog.excerpt}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
          {/* Author */}
          <Link
            to={`/profile/${blog.author?._id}`}
            className="flex items-center gap-2 hover:opacity-80"
          >
            <Avatar
              src={blog.author?.avatar}
              name={blog.author?.name}
              size="sm"
            />
            <div className="text-sm">
              <div className="font-medium text-gray-900 dark:text-white">
                {blog.author?.name}
              </div>
              <div className="text-gray-500 dark:text-gray-400 text-xs">
                {formatRelativeTime(blog.publishedAt || blog.createdAt)}
              </div>
            </div>
          </Link>

          {/* Stats */}
          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <IoEyeOutline />
              {blog.views || 0}
            </span>
            <button
              onClick={(e) => {
                e.preventDefault();
                onLike && onLike(blog._id);
              }}
              className={`flex items-center gap-1 ${
                hasLiked ? 'text-red-500' : ''
              } hover:text-red-500 transition-colors`}
            >
              {hasLiked ? <IoHeart /> : <IoHeartOutline />}
              {blog.likes || 0}
            </button>
            <span className="flex items-center gap-1">
              <IoChatbubbleOutline />
              {blog.comments || 0}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};

BlogCard.propTypes = {
  blog: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    slug: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    excerpt: PropTypes.string,
    coverImage: PropTypes.string,
    tags: PropTypes.arrayOf(PropTypes.string),
    status: PropTypes.string,
    author: PropTypes.shape({
      _id: PropTypes.string,
      name: PropTypes.string,
      avatar: PropTypes.string
    }),
    views: PropTypes.number,
    likes: PropTypes.number,
    comments: PropTypes.number,
    hasLiked: PropTypes.bool,
    publishedAt: PropTypes.string,
    createdAt: PropTypes.string
  }).isRequired,
  onLike: PropTypes.func,
  variant: PropTypes.oneOf(['default', 'compact'])
};

export default BlogCard;
