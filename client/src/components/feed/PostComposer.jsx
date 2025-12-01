/**
 * PostComposer Component
 * Create and edit feed posts with text, images, and polls
 */

import { useState } from 'react';
import PropTypes from 'prop-types';
import toast from 'react-hot-toast';
import {
  IoImageOutline,
  IoPollOutline,
  IoCloseCircle,
  IoAddCircle,
  IoTrashOutline
} from 'react-icons/io5';
import { Avatar } from '@components/common/Avatar';
import { Button } from '@components/common/Button';
import { Textarea } from '@components/common/Textarea';
import { Input } from '@components/common/Input';
import { useAuth } from '@hooks/useAuth';
import { MAX_IMAGE_SIZE } from '@utils/constants';

export const PostComposer = ({ post = null, onSubmit, onCancel }) => {
  const { user } = useAuth();
  const isEdit = Boolean(post);

  const [content, setContent] = useState(post?.content || '');
  const [images, setImages] = useState(post?.images || []);
  const [newImages, setNewImages] = useState([]);
  const [showPollCreator, setShowPollCreator] = useState(Boolean(post?.poll));
  const [poll, setPoll] = useState(
    post?.poll || {
      question: '',
      options: ['', ''],
      duration: 7 // days
    }
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    const totalImages = images.length + newImages.length + files.length;

    if (totalImages > 4) {
      toast.error('Maximum 4 images allowed');
      return;
    }

    // Validate file size
    const invalidFiles = files.filter(file => file.size > MAX_IMAGE_SIZE);
    if (invalidFiles.length > 0) {
      toast.error(`Images must be less than ${MAX_IMAGE_SIZE / 1024 / 1024}MB`);
      return;
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const invalidTypes = files.filter(file => !validTypes.includes(file.type));
    if (invalidTypes.length > 0) {
      toast.error('Only JPEG, PNG, and WebP images are allowed');
      return;
    }

    // Create preview URLs
    const newImagePreviews = files.map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }));

    setNewImages([...newImages, ...newImagePreviews]);
  };

  const removeNewImage = (index) => {
    const updated = [...newImages];
    URL.revokeObjectURL(updated[index].preview);
    updated.splice(index, 1);
    setNewImages(updated);
  };

  const removeExistingImage = (index) => {
    const updated = [...images];
    updated.splice(index, 1);
    setImages(updated);
  };

  const addPollOption = () => {
    if (poll.options.length >= 4) {
      toast.error('Maximum 4 poll options allowed');
      return;
    }
    setPoll({
      ...poll,
      options: [...poll.options, '']
    });
  };

  const removePollOption = (index) => {
    if (poll.options.length <= 2) {
      toast.error('At least 2 poll options required');
      return;
    }
    const updated = [...poll.options];
    updated.splice(index, 1);
    setPoll({ ...poll, options: updated });
  };

  const updatePollOption = (index, value) => {
    const updated = [...poll.options];
    updated[index] = value;
    setPoll({ ...poll, options: updated });
  };

  const handleSubmit = async () => {
    // Validation
    if (!content.trim() && newImages.length === 0 && !showPollCreator) {
      toast.error('Post content cannot be empty');
      return;
    }

    if (showPollCreator) {
      if (!poll.question.trim()) {
        toast.error('Poll question is required');
        return;
      }
      const validOptions = poll.options.filter(opt => opt.trim());
      if (validOptions.length < 2) {
        toast.error('At least 2 poll options required');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const postData = {
        content: content.trim(),
        images: images, // Keep existing images
        newImages: newImages.map(img => img.file)
      };

      if (showPollCreator) {
        postData.poll = {
          question: poll.question.trim(),
          options: poll.options.filter(opt => opt.trim()),
          duration: poll.duration
        };
      }

      await onSubmit(postData);

      // Cleanup
      newImages.forEach(img => URL.revokeObjectURL(img.preview));
      
      // Reset form
      setContent('');
      setImages([]);
      setNewImages([]);
      setShowPollCreator(false);
      setPoll({ question: '', options: ['', ''], duration: 7 });
    } catch (error) {
      console.error('Error submitting post:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <Avatar
          src={user?.avatar}
          name={user?.name}
          size="md"
        />
        <Textarea
          placeholder="What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          className="flex-1"
        />
      </div>

      {/* Image Previews */}
      {(images.length > 0 || newImages.length > 0) && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
          {/* Existing Images */}
          {images.map((image, index) => (
            <div key={`existing-${index}`} className="relative group">
              <img
                src={image}
                alt={`Existing ${index + 1}`}
                className="w-full h-32 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={() => removeExistingImage(index)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <IoCloseCircle className="text-xl" />
              </button>
            </div>
          ))}

          {/* New Images */}
          {newImages.map((image, index) => (
            <div key={`new-${index}`} className="relative group">
              <img
                src={image.preview}
                alt={`New ${index + 1}`}
                className="w-full h-32 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={() => removeNewImage(index)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <IoCloseCircle className="text-xl" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Poll Creator */}
      {showPollCreator && (
        <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-gray-900 dark:text-white">
              Create Poll
            </h4>
            <button
              onClick={() => setShowPollCreator(false)}
              className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <IoCloseCircle className="text-xl" />
            </button>
          </div>

          <Input
            label="Question"
            placeholder="Ask a question..."
            value={poll.question}
            onChange={(e) => setPoll({ ...poll, question: e.target.value })}
            className="mb-3"
          />

          <div className="space-y-2 mb-3">
            {poll.options.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  placeholder={`Option ${index + 1}`}
                  value={option}
                  onChange={(e) => updatePollOption(index, e.target.value)}
                  className="flex-1"
                />
                {poll.options.length > 2 && (
                  <button
                    onClick={() => removePollOption(index)}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                  >
                    <IoTrashOutline />
                  </button>
                )}
              </div>
            ))}
          </div>

          {poll.options.length < 4 && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<IoAddCircle />}
              onClick={addPollOption}
            >
              Add Option
            </Button>
          )}

          <div className="mt-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Poll Duration
            </label>
            <select
              value={poll.duration}
              onChange={(e) => setPoll({ ...poll, duration: parseInt(e.target.value) })}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value={1}>1 day</option>
              <option value={3}>3 days</option>
              <option value={7}>7 days</option>
              <option value={14}>14 days</option>
              <option value={30}>30 days</option>
            </select>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="flex gap-2">
          {/* Image Upload */}
          <label className="flex items-center gap-2 px-3 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer transition-colors">
            <IoImageOutline className="text-xl" />
            <span className="text-sm font-medium">Photo</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageSelect}
              className="hidden"
              disabled={showPollCreator}
            />
          </label>

          {/* Poll Toggle */}
          {!showPollCreator && images.length === 0 && newImages.length === 0 && (
            <button
              onClick={() => setShowPollCreator(true)}
              className="flex items-center gap-2 px-3 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <IoPollOutline className="text-xl" />
              <span className="text-sm font-medium">Poll</span>
            </button>
          )}
        </div>

        <div className="flex gap-2">
          {onCancel && (
            <Button variant="ghost" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>
          )}
          <Button
            onClick={handleSubmit}
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            {isEdit ? 'Update' : 'Post'}
          </Button>
        </div>
      </div>
    </div>
  );
};

PostComposer.propTypes = {
  post: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func
};

export default PostComposer;
