/**
 * CommentSection Component
 * Display and manage post comments with nested replies
 */

import { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import {
  IoSendOutline,
  IoEllipsisVertical,
  IoTrashOutline
} from 'react-icons/io5';
import { Avatar } from '@components/common/Avatar';
import { Button } from '@components/common/Button';
import { Dropdown } from '@components/common/Dropdown';
import { formatRelativeTime } from '@utils/formatters';
import { useAuth } from '@hooks/useAuth';

const Comment = ({ comment, onReply, onDelete, level = 0 }) => {
  const { user } = useAuth();
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyText, setReplyText] = useState('');

  const isOwner = user?._id === comment.author?._id;
  const maxNestLevel = 3;

  const handleReply = () => {
    if (replyText.trim()) {
      onReply(comment._id, replyText.trim());
      setReplyText('');
      setShowReplyBox(false);
    }
  };

  return (
    <div className={`${level > 0 ? 'ml-8 mt-3' : ''}`}>
      <div className="flex items-start gap-3">
        <Link to={`/profile/${comment.author?._id}`}>
          <Avatar
            src={comment.author?.avatar}
            name={comment.author?.name}
            size="sm"
          />
        </Link>

        <div className="flex-1 min-w-0">
          {/* Comment Content */}
          <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1">
              <Link
                to={`/profile/${comment.author?._id}`}
                className="font-semibold text-sm text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400"
              >
                {comment.author?.name}
              </Link>
              
              {isOwner && onDelete && (
                <Dropdown
                  trigger={
                    <button className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded">
                      <IoEllipsisVertical className="text-gray-500 text-sm" />
                    </button>
                  }
                >
                  <Dropdown.Item onClick={() => onDelete(comment._id)}>
                    <IoTrashOutline className="mr-2" />
                    Delete
                  </Dropdown.Item>
                </Dropdown>
              )}
            </div>

            <p className="text-sm text-gray-900 dark:text-white whitespace-pre-wrap">
              {comment.content}
            </p>
          </div>

          {/* Comment Actions */}
          <div className="flex items-center gap-4 mt-1 text-xs text-gray-500 dark:text-gray-400">
            <span>{formatRelativeTime(comment.createdAt)}</span>
            {level < maxNestLevel && (
              <button
                onClick={() => setShowReplyBox(!showReplyBox)}
                className="font-semibold hover:text-primary-600 dark:hover:text-primary-400"
              >
                Reply
              </button>
            )}
          </div>

          {/* Reply Box */}
          {showReplyBox && (
            <div className="flex items-start gap-2 mt-3">
              <Avatar
                src={user?.avatar}
                name={user?.name}
                size="xs"
              />
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  placeholder="Write a reply..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleReply()}
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <button
                  onClick={handleReply}
                  disabled={!replyText.trim()}
                  className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <IoSendOutline className="text-lg" />
                </button>
              </div>
            </div>
          )}

          {/* Nested Replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-3 space-y-3">
              {comment.replies.map((reply) => (
                <Comment
                  key={reply._id}
                  comment={reply}
                  onReply={onReply}
                  onDelete={onDelete}
                  level={level + 1}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

Comment.propTypes = {
  comment: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
    author: PropTypes.shape({
      _id: PropTypes.string,
      name: PropTypes.string,
      avatar: PropTypes.string
    }),
    createdAt: PropTypes.string.isRequired,
    replies: PropTypes.array
  }).isRequired,
  onReply: PropTypes.func.isRequired,
  onDelete: PropTypes.func,
  level: PropTypes.number
};

export const CommentSection = ({ comments = [], onAddComment, onDeleteComment }) => {
  const { user, isAuthenticated } = useAuth();
  const [commentText, setCommentText] = useState('');

  const handleSubmit = () => {
    if (commentText.trim()) {
      onAddComment(commentText.trim());
      setCommentText('');
    }
  };

  const handleReply = (parentId, content) => {
    onAddComment(content, parentId);
  };

  return (
    <div className="space-y-4">
      {/* Add Comment */}
      {isAuthenticated && (
        <div className="flex items-start gap-3 pb-4 border-b border-gray-200 dark:border-gray-700">
          <Avatar
            src={user?.avatar}
            name={user?.name}
            size="md"
          />
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button
              onClick={handleSubmit}
              disabled={!commentText.trim()}
              className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <IoSendOutline className="text-xl" />
            </button>
          </div>
        </div>
      )}

      {/* Comments List */}
      {comments.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500 dark:text-gray-400">
            No comments yet. Be the first to comment!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <Comment
              key={comment._id}
              comment={comment}
              onReply={handleReply}
              onDelete={onDeleteComment}
            />
          ))}
        </div>
      )}
    </div>
  );
};

CommentSection.propTypes = {
  comments: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      content: PropTypes.string.isRequired,
      author: PropTypes.shape({
        _id: PropTypes.string,
        name: PropTypes.string,
        avatar: PropTypes.string
      }),
      createdAt: PropTypes.string.isRequired,
      replies: PropTypes.array
    })
  ),
  onAddComment: PropTypes.func.isRequired,
  onDeleteComment: PropTypes.func
};

export default CommentSection;
