/**
 * ReviewDetails Page
 * View all reviews for a professor or course
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  IoArrowBack,
  IoAddCircleOutline,
  IoPersonOutline,
  IoBookOutline
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Button } from '@components/common/Button';
import { Select } from '@components/common/Select';
import { Loading } from '@components/common/Loading';
import { EmptyState } from '@components/common/EmptyState';
import { Modal } from '@components/common/Modal';
import { Textarea } from '@components/common/Textarea';
import { RatingStars } from '@components/reviews/RatingStars';
import { ReviewCard } from '@components/reviews/ReviewCard';
import { useAuth } from '@hooks/useAuth';
import reviewService from '@services/reviewService';
import toast from 'react-hot-toast';

export const ReviewDetails = () => {
  const { type, id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [target, setTarget] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('recent');
  const [reportModal, setReportModal] = useState({ isOpen: false, review: null });
  const [reportReason, setReportReason] = useState('');

  const isProfessor = type === 'professor';

  useEffect(() => {
    fetchDetails();
  }, [type, id, sortBy]);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const response = isProfessor
        ? await reviewService.getProfessorDetails(id, { sort: sortBy })
        : await reviewService.getCourseDetails(id, { sort: sortBy });
      
      setTarget(response.data.target);
      setReviews(response.data.reviews);
    } catch (error) {
      console.error('Error fetching details:', error);
      toast.error('Failed to load reviews');
      navigate('/reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleHelpfulClick = async (reviewId) => {
    try {
      await reviewService.markHelpful(reviewId);
    } catch (error) {
      console.error('Error marking helpful:', error);
      toast.error('Failed to update');
    }
  };

  const handleReport = (review) => {
    setReportModal({ isOpen: true, review });
  };

  const submitReport = async () => {
    if (!reportReason.trim()) {
      toast.error('Please provide a reason');
      return;
    }

    try {
      await reviewService.reportReview(reportModal.review._id, reportReason);
      toast.success('Review reported');
      setReportModal({ isOpen: false, review: null });
      setReportReason('');
    } catch (error) {
      console.error('Error reporting:', error);
      toast.error('Failed to report');
    }
  };

  if (loading) {
    return (
      <Container className="py-8">
        <div className="flex justify-center py-12"><Loading size="lg" /></div>
      </Container>
    );
  }

  if (!target) return null;

  return (
    <Container className="py-8">
      <button
        onClick={() => navigate('/reviews')}
        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6"
      >
        <IoArrowBack />
        <span>Back to Reviews</span>
      </button>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main Content */}
        <div className="flex-1">
          {/* Header */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm mb-6">
            <div className="flex items-start gap-4">
              <div className={`flex-shrink-0 w-16 h-16 rounded-lg flex items-center justify-center text-white text-2xl ${isProfessor ? 'bg-gradient-to-br from-primary-500 to-primary-600' : 'bg-gradient-to-br from-blue-500 to-blue-600'}`}>
                {isProfessor ? <IoPersonOutline /> : <IoBookOutline />}
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{target.name}</h1>
                <p className="text-gray-600 dark:text-gray-400">
                  {isProfessor ? target.department : target.code}
                </p>
                <div className="flex items-center gap-4 mt-3">
                  <RatingStars rating={target.averageRating} readonly size="md" />
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">
                    {target.averageRating.toFixed(1)}
                  </span>
                  <span className="text-gray-600 dark:text-gray-400">
                    ({target.reviewCount} reviews)
                  </span>
                </div>
              </div>
              {user && (
                <Link to="/reviews/write">
                  <Button size="sm">
                    <IoAddCircleOutline className="mr-1" />
                    Write Review
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Sort */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Reviews ({reviews.length})
            </h2>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              options={[
                { value: 'recent', label: 'Most Recent' },
                { value: 'helpful', label: 'Most Helpful' },
                { value: 'rating_high', label: 'Highest Rating' },
                { value: 'rating_low', label: 'Lowest Rating' }
              ]}
              className="w-48"
            />
          </div>

          {/* Reviews List */}
          {reviews.length === 0 ? (
            <EmptyState
              icon={IoAddCircleOutline}
              title="No reviews yet"
              description="Be the first to review!"
            />
          ) : (
            <div className="space-y-4">
              {reviews.map(review => (
                <ReviewCard
                  key={review._id}
                  review={review}
                  onHelpfulClick={handleHelpfulClick}
                  onReport={handleReport}
                />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="lg:w-80">
          {target.topTags && target.topTags.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Top Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {target.topTags.map((tag, index) => (
                  <span key={index} className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Report Modal */}
      <Modal
        isOpen={reportModal.isOpen}
        onClose={() => setReportModal({ isOpen: false, review: null })}
        title="Report Review"
      >
        <div className="space-y-4">
          <Textarea
            label="Reason for reporting"
            placeholder="Please explain why this review should be removed..."
            rows={4}
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
          />
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setReportModal({ isOpen: false, review: null })}>
              Cancel
            </Button>
            <Button variant="danger" onClick={submitReport}>
              Submit Report
            </Button>
          </div>
        </div>
      </Modal>
    </Container>
  );
};

export default ReviewDetails;
