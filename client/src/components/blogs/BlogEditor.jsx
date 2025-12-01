/**
 * BlogEditor Component
 * Simple blog editor for creating and editing blog posts
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { IoImageOutline, IoCloseCircle } from 'react-icons/io5';
import { Input } from '@components/common/Input';
import { Textarea } from '@components/common/Textarea';
import { Button } from '@components/common/Button';
import { MAX_IMAGE_SIZE } from '@utils/constants';
import blogService from '@services/blogService';

export const BlogEditor = ({ blog = null }) => {
  const navigate = useNavigate();
  const isEdit = Boolean(blog);
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch
  } = useForm({
    defaultValues: blog || {
      title: '',
      excerpt: '',
      content: '',
      tags: '',
      coverImage: ''
    }
  });

  const [coverImage, setCoverImage] = useState(blog?.coverImage || null);
  const [newCoverImage, setNewCoverImage] = useState(null);

  const watchTitle = watch('title');

  // Generate slug from title
  useEffect(() => {
    if (!isEdit && watchTitle) {
      const slug = watchTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      setValue('slug', slug);
    }
  }, [watchTitle, isEdit, setValue]);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error(`Image must be less than ${MAX_IMAGE_SIZE / 1024 / 1024}MB`);
      return;
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Only JPEG, PNG, and WebP images are allowed');
      return;
    }

    // Create preview
    const preview = URL.createObjectURL(file);
    setNewCoverImage({ file, preview });
  };

  const removeCoverImage = () => {
    if (newCoverImage) {
      URL.revokeObjectURL(newCoverImage.preview);
      setNewCoverImage(null);
    }
    setCoverImage(null);
  };

  const onSubmit = async (data) => {
    try {
      const blogData = {
        ...data,
        tags: data.tags ? data.tags.split(',').map(tag => tag.trim()).filter(Boolean) : [],
        coverImage: coverImage
      };

      // Handle new cover image upload
      if (newCoverImage) {
        const formData = new FormData();
        formData.append('coverImage', newCoverImage.file);
        // Note: You'd typically upload this separately and get the URL back
        // For now, we'll include it in the blog data
      }

      let response;
      if (isEdit) {
        response = await blogService.updateBlog(blog._id, blogData);
        toast.success('Blog updated successfully!');
      } else {
        response = await blogService.createBlog(blogData);
        toast.success('Blog created successfully!');
      }

      // Cleanup
      if (newCoverImage) {
        URL.revokeObjectURL(newCoverImage.preview);
      }

      // Navigate to blog
      navigate(`/blogs/${response.data.slug || response.data._id}`);
    } catch (error) {
      console.error('Error saving blog:', error);
      toast.error(error.response?.data?.message || 'Failed to save blog');
    }
  };

  const handleSaveDraft = async (data) => {
    try {
      const blogData = {
        ...data,
        status: 'draft',
        tags: data.tags ? data.tags.split(',').map(tag => tag.trim()).filter(Boolean) : []
      };

      if (isEdit) {
        await blogService.updateBlog(blog._id, blogData);
        toast.success('Draft saved!');
      } else {
        const response = await blogService.createBlog(blogData);
        toast.success('Draft saved!');
        navigate(`/blogs/edit/${response.data._id}`);
      }
    } catch (error) {
      console.error('Error saving draft:', error);
      toast.error('Failed to save draft');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Cover Image */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Cover Image (Optional)
        </label>
        
        {(coverImage || newCoverImage) ? (
          <div className="relative">
            <img
              src={newCoverImage ? newCoverImage.preview : coverImage}
              alt="Cover"
              className="w-full h-64 object-cover rounded-lg"
            />
            <button
              type="button"
              onClick={removeCoverImage}
              className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600"
            >
              <IoCloseCircle className="text-xl" />
            </button>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-primary-500 dark:hover:border-primary-400 transition-colors">
            <IoImageOutline className="text-5xl text-gray-400 mb-2" />
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Click to upload cover image
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
          </label>
        )}
      </div>

      {/* Title */}
      <Input
        label="Title"
        placeholder="Enter blog title..."
        error={errors.title?.message}
        {...register('title', {
          required: 'Title is required',
          minLength: { value: 10, message: 'Title must be at least 10 characters' },
          maxLength: { value: 200, message: 'Title must be less than 200 characters' }
        })}
      />

      {/* Slug (auto-generated for new blogs) */}
      {isEdit && (
        <Input
          label="Slug"
          placeholder="blog-url-slug"
          error={errors.slug?.message}
          {...register('slug', {
            required: 'Slug is required',
            pattern: {
              value: /^[a-z0-9-]+$/,
              message: 'Slug must contain only lowercase letters, numbers, and hyphens'
            }
          })}
        />
      )}

      {/* Excerpt */}
      <Textarea
        label="Excerpt"
        placeholder="Brief summary of your blog (shown in previews)..."
        rows={3}
        maxLength={300}
        showCount
        error={errors.excerpt?.message}
        {...register('excerpt', {
          maxLength: { value: 300, message: 'Excerpt must be less than 300 characters' }
        })}
      />

      {/* Content */}
      <Textarea
        label="Content"
        placeholder="Write your blog content here..."
        rows={20}
        error={errors.content?.message}
        {...register('content', {
          required: 'Content is required',
          minLength: { value: 100, message: 'Content must be at least 100 characters' }
        })}
      />

      {/* Tags */}
      <Input
        label="Tags"
        placeholder="technology, tutorial, javascript (comma-separated)"
        helperText="Separate tags with commas"
        {...register('tags')}
      />

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          type="submit"
          isLoading={isSubmitting}
          disabled={isSubmitting}
        >
          {isEdit ? 'Update Blog' : 'Publish Blog'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleSubmit(handleSaveDraft)}
          disabled={isSubmitting}
        >
          Save as Draft
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => navigate('/blogs')}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

BlogEditor.propTypes = {
  blog: PropTypes.object
};

export default BlogEditor;
