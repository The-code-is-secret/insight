/**
 * PostDetails Page
 * Detailed view of a single post with comments
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { IoArrowBack } from 'react-icons/io5';
import { Button } from '@components/common/Button';
import { Loading } from '@components/common/Loading';
import { Alert } from '@components/common/Alert';
import { Modal } from '@components/common/Modal';
import { Textarea } from '@components/common/Textarea';
import { PostCard } from '@components/feed/PostCard';
import { CommentSection } from '@components/feed/CommentSection';
import { useAuth } from '@hooks/useAuth';
import feedService from '@services/feedService';

const PostDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [reportModal, setReportModal] = useState({ isOpen: false, reason: '' });

  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [id]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await feedService.getPostById(id);
      setPost(response.data);
    } catch (error) {
      console.error('Error fetching post:', error);
      setError(error.response?.data?.message || 'Failed to load post');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await feedService.getComments(id);
      setComments(response.data.comments || response.data);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to like posts');
      navigate('/login');
      return;
    }

    try {
      await feedService.toggleLike(id);
      setPost({
        ...post,
        hasLiked: !post.hasLiked,
        likes: post.hasLiked ? post.likes - 1 : post.likes + 1
      });
    } catch (error) {
      console.error('Error toggling like:', error);
      toast.error('Failed to update like');
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Post by ${post.author?.name}`,
          text: post.content,
          url
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard!');
      } catch (error) {
        toast.error('Failed to copy link');
      }
    }
  };

  const handleVote = async (postId, optionIndex) => {
    if (!isAuthenticated) {
      toast.error('Please login to vote');
      navigate('/login');
      return;
    }

    try {
      await feedService.voteOnPoll(postId, optionIndex);
      
      const updatedOptions = post.poll.options.map((opt, idx) => ({
        ...opt,
        votes: idx === optionIndex ? opt.votes + 1 : opt.votes
      }));
      
      setPost({
        ...post,
        poll: {
          ...post.poll,
          options: updatedOptions,
          hasVoted: true,
          userVote: optionIndex
        }
      });
      
      toast.success('Vote recorded!');
    } catch (error) {
      console.error('Error voting:', error);
      toast.error(error.response?.data?.message || 'Failed to vote');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      await feedService.deletePost(id);
      toast.success('Post deleted successfully');
      navigate('/feed');
    } catch (error) {
      console.error('Error deleting post:', error);
      toast.error(error.response?.data?.message || 'Failed to delete post');
    }
  };

  const handleReport = () => {
    if (!isAuthenticated) {
      toast.error('Please login to report posts');
      navigate('/login');
      return;
    }

    setReportModal({ isOpen: true, reason: '' });
  };

  const submitReport = async () => {
    if (!reportModal.reason.trim()) {
      toast.error('Please provide a reason for reporting');
      return;
    }

    try {
      await feedService.reportPost(id, reportModal.reason);
      toast.success('Post reported successfully');
      setReportModal({ isOpen: false, reason: '' });
    } catch (error) {
      console.error('Error reporting post:', error);
      toast.error(error.response?.data?.message || 'Failed to report post');
    }
  };

  const handleAddComment = async (content, parentId = null) => {
    if (!isAuthenticated) {
      toast.error('Please login to comment');
      navigate('/login');
      return;
    }

    try {
      await feedService.addComment(id, content, parentId);
      toast.success('Comment added!');
      fetchComments();
      setPost({ ...post, comments: post.comments + 1 });
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error(error.response?.data?.message || 'Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return;
    }

    try {
      await feedService.deleteComment(id, commentId);
      toast.success('Comment deleted');
      fetchComments();
      setPost({ ...post, comments: post.comments - 1 });
    } catch (error) {
      console.error('Error deleting comment:', error);
      toast.error(error.response?.data?.message || 'Failed to delete comment');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Alert variant="danger" className="mb-4">
            {error}
          </Alert>
          <Button
            leftIcon={<IoArrowBack />}
            onClick={() => navigate('/feed')}
          >
            Back to Feed
          </Button>
        </div>
      </div>
    );
  }

  if (!post) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          leftIcon={<IoArrowBack />}
          onClick={() => navigate('/feed')}
          className="mb-6"
        >
          Back to Feed
        </Button>

        {/* Post */}
        <div className="mb-6">
          <PostCard
            post={post}
            onLike={handleLike}
            onShare={handleShare}
            onVote={handleVote}
            onDelete={handleDelete}
            onReport={handleReport}
            showComments={false}
          />
        </div>

        {/* Comments */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Comments ({comments.length})
          </h3>
          <CommentSection
            comments={comments}
            onAddComment={handleAddComment}
            onDeleteComment={handleDeleteComment}
          />
        </div>
      </div>

      {/* Report Modal */}
      <Modal
        isOpen={reportModal.isOpen}
        onClose={() => setReportModal({ isOpen: false, reason: '' })}
        title="Report Post"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Please provide a reason for reporting this post.
          </p>
          <Textarea
            label="Reason"
            placeholder="e.g., Inappropriate content, spam, harassment..."
            value={reportModal.reason}
            onChange={(e) => setReportModal({ ...reportModal, reason: e.target.value })}
            rows={4}
            required
          />
          <div className="flex gap-3">
            <Button variant="danger" onClick={submitReport}>
              Submit Report
            </Button>
            <Button
              variant="outline"
              onClick={() => setReportModal({ isOpen: false, reason: '' })}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PostDetails;
