/**
 * ReviewForm Component
 * Form for submitting professor and course reviews
 */

import { useState } from 'react';
import PropTypes from 'prop-types';
import { useForm } from 'react-hook-form';
import { RatingStars } from './RatingStars';
import { Textarea } from '@components/common/Textarea';
import { Checkbox } from '@components/common/Checkbox';
import { Button } from '@components/common/Button';

const PROFESSOR_TAGS = [
  'Clear Explanations',
  'Helpful',
  'Tough Grader',
  'Fair Grading',
  'Inspiring',
  'Accessible',
  'Engaging Lectures',
  'Responsive',
  'Challenging',
  'Patient'
];

const COURSE_TAGS = [
  'Well Organized',
  'Interesting Content',
  'Heavy Workload',
  'Useful',
  'Challenging',
  'Easy',
  'Practical',
  'Theoretical',
  'Group Projects',
  'Good Resources'
];

export const ReviewForm = ({ 
  reviewType = 'professor', 
  onSubmit,
  initialValues = null,
  isSubmitting = false 
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue
  } = useForm({
    defaultValues: initialValues || {
      rating: 0,
      content: '',
      tags: [],
      isAnonymous: false
    }
  });

  const [rating, setRating] = useState(initialValues?.rating || 0);
  const [selectedTags, setSelectedTags] = useState(initialValues?.tags || []);

  const availableTags = reviewType === 'professor' ? PROFESSOR_TAGS : COURSE_TAGS;

  const handleRatingChange = (value) => {
    setRating(value);
    setValue('rating', value);
  };

  const handleTagToggle = (tag) => {
    const newTags = selectedTags.includes(tag)
      ? selectedTags.filter(t => t !== tag)
      : [...selectedTags, tag];
    
    setSelectedTags(newTags);
    setValue('tags', newTags);
  };

  const onSubmitForm = (data) => {
    if (rating === 0) {
      return;
    }
    onSubmit({
      ...data,
      rating,
      tags: selectedTags
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-6">
      {/* Rating */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Overall Rating <span className="text-red-500">*</span>
        </label>
        <RatingStars
          rating={rating}
          onChange={handleRatingChange}
          size="xl"
          showValue
        />
        {rating === 0 && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            Please select a rating
          </p>
        )}
      </div>

      {/* Review Content */}
      <Textarea
        label="Your Review"
        placeholder={`Share your experience with this ${reviewType}...`}
        rows={6}
        required
        maxLength={1000}
        showCount
        error={errors.content?.message}
        {...register('content', {
          required: 'Review content is required',
          minLength: { value: 50, message: 'Review must be at least 50 characters' },
          maxLength: { value: 1000, message: 'Review must be less than 1000 characters' }
        })}
      />

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          Tags (Select all that apply)
        </label>
        <div className="flex flex-wrap gap-2">
          {availableTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => handleTagToggle(tag)}
              className={`
                px-3 py-1.5 rounded-full text-sm font-medium transition-colors
                ${selectedTags.includes(tag)
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }
              `}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Anonymous Option */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
        <Checkbox
          label="Post anonymously"
          helperText="Your name will be hidden from other users"
          {...register('isAnonymous')}
        />
      </div>

      {/* Guidelines */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 dark:text-blue-200 mb-2">
          Review Guidelines
        </h4>
        <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1 list-disc list-inside">
          <li>Be honest and constructive</li>
          <li>Focus on your personal experience</li>
          <li>Avoid offensive language</li>
          <li>Don't share personal information</li>
        </ul>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-3">
        <Button
          type="submit"
          isLoading={isSubmitting}
          disabled={isSubmitting || rating === 0}
        >
          Submit Review
        </Button>
      </div>
    </form>
  );
};

ReviewForm.propTypes = {
  reviewType: PropTypes.oneOf(['professor', 'course']),
  onSubmit: PropTypes.func.isRequired,
  initialValues: PropTypes.object,
  isSubmitting: PropTypes.bool
};

export default ReviewForm;
