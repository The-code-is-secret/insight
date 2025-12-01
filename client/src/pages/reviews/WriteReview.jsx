/**
 * WriteReview Page
 * Form to submit professor or course review
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoCreateOutline } from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Tabs } from '@components/common/Tabs';
import { Select } from '@components/common/Select';
import { ReviewForm } from '@components/reviews/ReviewForm';
import reviewService from '@services/reviewService';
import toast from 'react-hot-toast';

export const WriteReview = () => {
  const navigate = useNavigate();
  const [reviewType, setReviewType] = useState('professor');
  const [selectedProfessor, setSelectedProfessor] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [professors, setProfessors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const tabs = [
    { id: 'professor', label: 'Professor Review' },
    { id: 'course', label: 'Course Review' }
  ];

  const handleSubmit = async (formData) => {
    const targetId = reviewType === 'professor' ? selectedProfessor : selectedCourse;
    
    if (!targetId) {
      toast.error(`Please select a ${reviewType}`);
      return;
    }

    try {
      setIsSubmitting(true);
      await reviewService.createReview({
        ...formData,
        reviewType,
        targetId
      });
      
      toast.success('Review submitted successfully!');
      navigate(reviewType === 'professor' 
        ? `/reviews/professor/${targetId}` 
        : `/reviews/course/${targetId}`
      );
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container className="py-8 max-w-4xl">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
          <IoCreateOutline className="text-2xl text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Write a Review
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Share your experience with professors or courses
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
        <Tabs
          tabs={tabs}
          activeTab={reviewType}
          onChange={setReviewType}
          className="mb-6"
        />

        <div className="space-y-6">
          {/* Select Professor/Course */}
          <Select
            label={`Select ${reviewType === 'professor' ? 'Professor' : 'Course'}`}
            required
            value={reviewType === 'professor' ? selectedProfessor : selectedCourse}
            onChange={(e) => reviewType === 'professor' 
              ? setSelectedProfessor(e.target.value)
              : setSelectedCourse(e.target.value)
            }
            options={[
              { value: '', label: `Choose a ${reviewType}...` },
              ...(reviewType === 'professor' ? professors : courses).map(item => ({
                value: item._id,
                label: item.name
              }))
            ]}
          />

          {/* Review Form */}
          <ReviewForm
            reviewType={reviewType}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
          />
        </div>
      </div>
    </Container>
  );
};

export default WriteReview;
