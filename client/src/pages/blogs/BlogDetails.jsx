/**
 * BlogDetails Page
 * Full blog view with content, comments, and interactions
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  IoArrowBack,
  IoHeartOutline,
  IoHeart,
  IoShareSocialOutline,
  IoEyeOutline,
  IoChatbubbleOutline,
  IoTimeOutline,
  IoCalendarOutline,
  IoPersonCircleOutline
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Avatar } from '@components/common/Avatar';
import { Button } from '@components/common/Button';
import { Loading } from '@components/common/Loading';
import { CommentSection } from '@components/feed/CommentSection';
import { BlogCard } from '@components/blogs/BlogCard';
import { useAuth } from '@hooks/useAuth';
import blogService from '@services/blogService';
import toast from 'react-hot-toast';
import { formatDate, formatRelativeTime } from '@utils/formatters';

export const BlogDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [blog, setBlog] = useState(null);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    fetchBlog();
  }, [slug]);

  useEffect(() => {
    if (blog) {
      setIsLiked(blog.likes?.includes(user?._id));
      fetchRelatedBlogs();
    }
  }, [blog, user]);

  const fetchBlog = async () => {
    try {
      setLoading(true);
      const response = await blogService.getBlogBySlug(slug);
      setBlog(response.data);
    } catch (error) {
      console.error('Error fetching blog:', error);
      toast.error('Failed to load blog');
      navigate('/blogs');
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedBlogs = async () => {
    try {
      const response = await blogService.getBlogs({
        tag: blog.tags?.[0],
        limit: 3,
        exclude: blog._id
      });
      setRelatedBlogs(response.data.blogs);
    } catch (error) {
      console.error('Error fetching related blogs:', error);
    }
  };

  const handleLike = async () => {
    if (!user) {
      toast.error('Please login to like blogs');
      return;
    }

    try {
      setIsLiked(!isLiked);
      setBlog(prev => ({
        ...prev,
        likesCount: isLiked ? prev.likesCount - 1 : prev.likesCount + 1
      }));

      await blogService.likeBlog(blog._id);
    } catch (error) {
      setIsLiked(isLiked);
      setBlog(prev => ({
        ...prev,
        likesCount: isLiked ? prev.likesCount + 1 : prev.likesCount - 1
      }));
      console.error('Error liking blog:', error);
      toast.error('Failed to like blog');
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: blog.title,
          text: blog.excerpt,
          url
        });
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Error sharing:', error);
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard!');
      } catch (error) {
        console.error('Error copying to clipboard:', error);
        toast.error('Failed to copy link');
      }
    }
  };

  const calculateReadTime = (content) => {
    const wordsPerMinute = 200;
    const wordCount = content.trim().split(/\s+/).length;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return minutes;
  };

  if (loading) {
    return (
      <Container className="py-8">
        <div className="flex justify-center py-12">
          <Loading size="lg" />
        </div>
      </Container>
    );
  }

  if (!blog) {
    return null;
  }

  const readTime = calculateReadTime(blog.content);

  return (
    <Container className="py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main Content */}
        <article className="flex-1 max-w-4xl">
          {/* Back Button */}
          <button
            onClick={() => navigate('/blogs')}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6"
          >
            <IoArrowBack />
            <span>Back to Blogs</span>
          </button>

          {/* Blog Header */}
          <header className="mb-8">
            {/* Tags */}
            {blog.tags && blog.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {blog.tags.map((tag, index) => (
                  <Link
                    key={index}
                    to={`/blogs?tag=${tag}`}
                    className="px-3 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full text-sm font-medium hover:bg-primary-200 dark:hover:bg-primary-800"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Title */}
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {blog.title}
            </h1>

            {/* Excerpt */}
            {blog.excerpt && (
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">
                {blog.excerpt}
              </p>
            )}

            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
              {/* Author */}
              <Link
                to={`/profile/${blog.author._id}`}
                className="flex items-center gap-2 hover:text-gray-900 dark:hover:text-white"
              >
                <Avatar
                  src={blog.author.avatar}
                  alt={blog.author.name}
                  size="sm"
                />
                <span className="font-medium">{blog.author.name}</span>
              </Link>

              <span>•</span>

              {/* Date */}
              <div className="flex items-center gap-1">
                <IoCalendarOutline />
                <time dateTime={blog.publishedAt}>
                  {formatDate(blog.publishedAt)}
                </time>
              </div>

              <span>•</span>

              {/* Read Time */}
              <div className="flex items-center gap-1">
                <IoTimeOutline />
                <span>{readTime} min read</span>
              </div>

              <span>•</span>

              {/* Views */}
              <div className="flex items-center gap-1">
                <IoEyeOutline />
                <span>{blog.viewsCount} views</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4 mt-6">
              <Button
                variant={isLiked ? 'primary' : 'outline'}
                size="sm"
                onClick={handleLike}
                className="flex items-center gap-2"
              >
                {isLiked ? (
                  <IoHeart className="text-red-500" />
                ) : (
                  <IoHeartOutline />
                )}
                <span>{blog.likesCount}</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
                className="flex items-center gap-2"
              >
                <IoShareSocialOutline />
                <span>Share</span>
              </Button>
            </div>
          </header>

          {/* Cover Image */}
          {blog.coverImage && (
            <img
              src={blog.coverImage}
              alt={blog.title}
              className="w-full rounded-lg mb-8"
            />
          )}

          {/* Content */}
          <div className="prose prose-lg dark:prose-invert max-w-none mb-12">
            {blog.content.split('\n').map((paragraph, index) => (
              paragraph.trim() && (
                <p key={index} className="mb-4 text-gray-700 dark:text-gray-300 leading-relaxed">
                  {paragraph}
                </p>
              )
            ))}
          </div>

          {/* Comments Section */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <IoChatbubbleOutline />
              Comments ({blog.commentsCount})
            </h2>
            <CommentSection
              postId={blog._id}
              postType="blog"
            />
          </div>
        </article>

        {/* Sidebar */}
        <aside className="lg:w-80 space-y-6">
          {/* Author Card */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Avatar
                src={blog.author.avatar}
                alt={blog.author.name}
                size="lg"
              />
              <div>
                <Link
                  to={`/profile/${blog.author._id}`}
                  className="font-semibold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400"
                >
                  {blog.author.name}
                </Link>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {blog.author.branch} • {blog.author.year}
                </p>
              </div>
            </div>
            {blog.author.bio && (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {blog.author.bio}
              </p>
            )}
          </div>

          {/* Related Blogs */}
          {relatedBlogs.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Related Blogs
              </h2>
              <div className="space-y-4">
                {relatedBlogs.map(relatedBlog => (
                  <BlogCard
                    key={relatedBlog._id}
                    blog={relatedBlog}
                    variant="compact"
                  />
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </Container>
  );
};

export default BlogDetails;
