/**
 * CreateBlog Page
 * Create or edit a blog post
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IoDocumentTextOutline } from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { BlogEditor } from '@components/blogs/BlogEditor';
import { Loading } from '@components/common/Loading';
import blogService from '@services/blogService';
import toast from 'react-hot-toast';

export const CreateBlog = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      fetchBlog();
    }
  }, [id]);

  const fetchBlog = async () => {
    try {
      setLoading(true);
      const response = await blogService.getBlogById(id);
      setBlog(response.data);
    } catch (error) {
      console.error('Error fetching blog:', error);
      toast.error('Failed to load blog');
      navigate('/blogs');
    } finally {
      setLoading(false);
    }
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

  return (
    <Container className="py-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
          <IoDocumentTextOutline className="text-2xl text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {isEdit ? 'Edit Blog' : 'Write a Blog'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {isEdit ? 'Update your blog post' : 'Share your knowledge with the community'}
          </p>
        </div>
      </div>

      {/* Editor */}
      <BlogEditor blog={blog} />
    </Container>
  );
};

export default CreateBlog;
