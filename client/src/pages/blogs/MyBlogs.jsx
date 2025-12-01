/**
 * MyBlogs Page
 * Manage user's blog posts (drafts and published)
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IoAddCircleOutline,
  IoCreateOutline,
  IoTrashOutline,
  IoEyeOutline,
  IoEyeOffOutline
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Tabs } from '@components/common/Tabs';
import { Button } from '@components/common/Button';
import { Loading } from '@components/common/Loading';
import { EmptyState } from '@components/common/EmptyState';
import { Modal } from '@components/common/Modal';
import { BlogCard } from '@components/blogs/BlogCard';
import blogService from '@services/blogService';
import toast from 'react-hot-toast';
import { formatDate } from '@utils/formatters';

export const MyBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, blogId: null });

  useEffect(() => {
    fetchBlogs();
  }, [activeTab]);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const status = activeTab === 'all' ? undefined : activeTab;
      const response = await blogService.getUserBlogs({ status });
      setBlogs(response.data);
    } catch (error) {
      console.error('Error fetching blogs:', error);
      toast.error('Failed to load blogs');
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublish = async (blogId, currentStatus) => {
    try {
      await blogService.togglePublish(blogId);
      toast.success(
        currentStatus === 'published' 
          ? 'Blog unpublished successfully' 
          : 'Blog published successfully'
      );
      fetchBlogs();
    } catch (error) {
      console.error('Error toggling publish status:', error);
      toast.error('Failed to update blog status');
    }
  };

  const handleDelete = async () => {
    try {
      await blogService.deleteBlog(deleteModal.blogId);
      toast.success('Blog deleted successfully');
      setBlogs(blogs.filter(blog => blog._id !== deleteModal.blogId));
      setDeleteModal({ isOpen: false, blogId: null });
    } catch (error) {
      console.error('Error deleting blog:', error);
      toast.error('Failed to delete blog');
    }
  };

  const tabs = [
    {
      id: 'all',
      label: 'All',
      count: blogs.length
    },
    {
      id: 'published',
      label: 'Published',
      count: blogs.filter(blog => blog.status === 'published').length
    },
    {
      id: 'draft',
      label: 'Drafts',
      count: blogs.filter(blog => blog.status === 'draft').length
    }
  ];

  const filteredBlogs = activeTab === 'all' 
    ? blogs 
    : blogs.filter(blog => blog.status === activeTab);

  return (
    <Container className="py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            My Blogs
          </h1>
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            Manage your blog posts
          </p>
        </div>
        <Link to="/blogs/create">
          <Button>
            <IoAddCircleOutline className="text-xl mr-2" />
            Write a Blog
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        className="mb-6"
      />

      {/* Blogs List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loading size="lg" />
        </div>
      ) : filteredBlogs.length === 0 ? (
        <EmptyState
          icon={IoCreateOutline}
          title={`No ${activeTab === 'draft' ? 'drafts' : activeTab === 'published' ? 'published blogs' : 'blogs'} yet`}
          description={
            activeTab === 'all'
              ? "Start writing your first blog post"
              : activeTab === 'draft'
              ? "Your draft blogs will appear here"
              : "Publish a blog to see it here"
          }
          action={
            <Link to="/blogs/create">
              <Button>
                <IoAddCircleOutline className="text-xl mr-2" />
                Write a Blog
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredBlogs.map(blog => (
            <div
              key={blog._id}
              className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <Link
                        to={`/blogs/${blog.slug || blog._id}`}
                        className="text-xl font-semibold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400"
                      >
                        {blog.title}
                      </Link>
                      {blog.status === 'draft' && (
                        <span className="ml-2 px-2 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300 text-xs font-medium rounded">
                          Draft
                        </span>
                      )}
                    </div>
                  </div>

                  {blog.excerpt && (
                    <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                      {blog.excerpt}
                    </p>
                  )}

                  {/* Tags */}
                  {blog.tags && blog.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {blog.tags.slice(0, 3).map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Meta */}
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                    <span>{formatDate(blog.createdAt)}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <IoEyeOutline />
                      {blog.viewsCount} views
                    </span>
                    <span>•</span>
                    <span>{blog.likesCount} likes</span>
                    <span>•</span>
                    <span>{blog.commentsCount} comments</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex md:flex-col gap-2">
                  <Link to={`/blogs/edit/${blog._id}`}>
                    <Button variant="outline" size="sm">
                      <IoCreateOutline className="mr-1" />
                      Edit
                    </Button>
                  </Link>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTogglePublish(blog._id, blog.status)}
                  >
                    {blog.status === 'published' ? (
                      <>
                        <IoEyeOffOutline className="mr-1" />
                        Unpublish
                      </>
                    ) : (
                      <>
                        <IoEyeOutline className="mr-1" />
                        Publish
                      </>
                    )}
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteModal({ isOpen: true, blogId: blog._id })}
                    className="text-red-600 hover:text-red-700 hover:border-red-600"
                  >
                    <IoTrashOutline className="mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, blogId: null })}
        title="Delete Blog"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Are you sure you want to delete this blog? This action cannot be undone.
          </p>
          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={() => setDeleteModal({ isOpen: false, blogId: null })}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </Container>
  );
};

export default MyBlogs;
