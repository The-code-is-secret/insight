/**
 * Feed Page
 * Main activity feed with posts, polls, and interactions
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { IoNewspaperOutline } from 'react-icons/io5';
import { Button } from '@components/common/Button';
import { Tabs } from '@components/common/Tabs';
import { EmptyState } from '@components/common/EmptyState';
import { Loading } from '@components/common/Loading';
import { Modal } from '@components/common/Modal';
import { Textarea } from '@components/common/Textarea';
import { PostCard } from '@components/feed/PostCard';
import { PostComposer } from '@components/feed/PostComposer';
import { useAuth } from '@hooks/useAuth';
import feedService from '@services/feedService';

const Feed = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [showComposer, setShowComposer] = useState(false);
  
  // Report Modal State
  const [reportModal, setReportModal] = useState({
    isOpen: false,
    postId: null,
    reason: ''
  });

  useEffect(() => {
    fetchFeed();
  }, [activeTab]);

  const fetchFeed = async () => {
    try {
      setLoading(true);
      const params = {
        type: activeTab === 'all' ? undefined : activeTab
      };

      const response = await feedService.getFeed(params);
      setPosts(response.data.posts || response.data);
    } catch (error) {
      console.error('Error fetching feed:', error);
      toast.error('Failed to load feed');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (postData) => {
    try {
      const formData = new FormData();
      formData.append('content', postData.content);
      
      if (postData.newImages) {
        postData.newImages.forEach((image) => {
          formData.append('images', image);
        });
      }

      if (postData.poll) {
        formData.append('poll', JSON.stringify(postData.poll));
      }

      await feedService.createPost(formData);
      toast.success('Post created successfully!');
      setShowComposer(false);
      fetchFeed();
    } catch (error) {
      console.error('Error creating post:', error);
      toast.error(error.response?.data?.message || 'Failed to create post');
      throw error;
    }
  };

  const handleLike = async (postId) => {
    if (!isAuthenticated) {
      toast.error('Please login to like posts');
      navigate('/login');
      return;
    }

    try {
      await feedService.toggleLike(postId);
      
      // Update UI optimistically
      setPosts(posts.map(post => {
        if (post._id === postId) {
          return {
            ...post,
            hasLiked: !post.hasLiked,
            likes: post.hasLiked ? post.likes - 1 : post.likes + 1
          };
        }
        return post;
      }));
    } catch (error) {
      console.error('Error toggling like:', error);
      toast.error('Failed to update like');
      fetchFeed(); // Refresh to get correct state
    }
  };

  const handleComment = (postId) => {
    navigate(`/feed/${postId}`);
  };

  const handleShare = async (postId) => {
    const post = posts.find(p => p._id === postId);
    const url = `${window.location.origin}/feed/${postId}`;
    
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
      
      // Update UI
      setPosts(posts.map(post => {
        if (post._id === postId && post.poll) {
          const updatedOptions = post.poll.options.map((opt, idx) => ({
            ...opt,
            votes: idx === optionIndex ? opt.votes + 1 : opt.votes
          }));
          return {
            ...post,
            poll: {
              ...post.poll,
              options: updatedOptions,
              hasVoted: true,
              userVote: optionIndex
            }
          };
        }
        return post;
      }));
      
      toast.success('Vote recorded!');
    } catch (error) {
      console.error('Error voting:', error);
      toast.error(error.response?.data?.message || 'Failed to vote');
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      await feedService.deletePost(postId);
      toast.success('Post deleted successfully');
      setPosts(posts.filter(post => post._id !== postId));
    } catch (error) {
      console.error('Error deleting post:', error);
      toast.error(error.response?.data?.message || 'Failed to delete post');
    }
  };

  const handleReport = (postId) => {
    if (!isAuthenticated) {
      toast.error('Please login to report posts');
      navigate('/login');
      return;
    }

    setReportModal({
      isOpen: true,
      postId,
      reason: ''
    });
  };

  const submitReport = async () => {
    if (!reportModal.reason.trim()) {
      toast.error('Please provide a reason for reporting');
      return;
    }

    try {
      await feedService.reportPost(reportModal.postId, reportModal.reason);
      toast.success('Post reported successfully');
      setReportModal({ isOpen: false, postId: null, reason: '' });
    } catch (error) {
      console.error('Error reporting post:', error);
      toast.error(error.response?.data?.message || 'Failed to report post');
    }
  };

  const tabs = [
    { id: 'all', label: 'All Posts' },
    { id: 'following', label: 'Following' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Feed
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Stay updated with campus activities
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <Tabs
            tabs={tabs}
            activeTab={activeTab}
            onChange={setActiveTab}
            variant="line"
          />
        </div>

        {/* Post Composer */}
        {isAuthenticated && !showComposer && (
          <div className="mb-6">
            <button
              onClick={() => setShowComposer(true)}
              className="w-full p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 text-left text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              What's on your mind?
            </button>
          </div>
        )}

        {showComposer && (
          <div className="mb-6">
            <PostComposer
              onSubmit={handleCreatePost}
              onCancel={() => setShowComposer(false)}
            />
          </div>
        )}

        {/* Posts Feed */}
        {loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <Loading.SkeletonCard key={i} />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <EmptyState
            icon={<IoNewspaperOutline className="text-6xl" />}
            title="No posts yet"
            description={
              activeTab === 'following'
                ? "Follow people to see their posts here"
                : "Be the first to share something!"
            }
            action={
              isAuthenticated && activeTab === 'all' && (
                <Button onClick={() => setShowComposer(true)}>
                  Create Post
                </Button>
              )
            }
          />
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onLike={handleLike}
                onComment={handleComment}
                onShare={handleShare}
                onVote={handleVote}
                onDelete={handleDelete}
                onReport={handleReport}
              />
            ))}
          </div>
        )}
      </div>

      {/* Report Modal */}
      <Modal
        isOpen={reportModal.isOpen}
        onClose={() => setReportModal({ isOpen: false, postId: null, reason: '' })}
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
            onChange={(e) => setReportModal(prev => ({ ...prev, reason: e.target.value }))}
            rows={4}
            required
          />
          <div className="flex gap-3">
            <Button variant="danger" onClick={submitReport}>
              Submit Report
            </Button>
            <Button
              variant="outline"
              onClick={() => setReportModal({ isOpen: false, postId: null, reason: '' })}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Feed;
