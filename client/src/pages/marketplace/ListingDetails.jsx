/**
 * ListingDetails Page
 * Detailed view of a marketplace listing
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  IoArrowBack,
  IoLocationOutline,
  IoTimeOutline,
  IoShareSocialOutline,
  IoFlagOutline,
  IoPencilOutline,
  IoTrashOutline,
  IoCheckmarkCircle,
  IoCloseCircle
} from 'react-icons/io5';
import { Button } from '@components/common/Button';
import { Badge } from '@components/common/Badge';
import { Avatar } from '@components/common/Avatar';
import { Card } from '@components/common/Card';
import { Loading } from '@components/common/Loading';
import { Alert } from '@components/common/Alert';
import { Modal } from '@components/common/Modal';
import { Textarea } from '@components/common/Textarea';
import { useAuth } from '@hooks/useAuth';
import { formatCurrency, formatRelativeTime } from '@utils/formatters';
import marketplaceService from '@services/marketplaceService';

const ListingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  
  const [interestModal, setInterestModal] = useState({ isOpen: false, message: '' });
  const [reportModal, setReportModal] = useState({ isOpen: false, reason: '' });

  useEffect(() => {
    fetchListing();
  }, [id]);

  const fetchListing = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await marketplaceService.getListingById(id);
      setListing(response.data);
    } catch (error) {
      console.error('Error fetching listing:', error);
      setError(error.response?.data?.message || 'Failed to load listing');
    } finally {
      setLoading(false);
    }
  };

  const handleInterest = () => {
    if (!isAuthenticated) {
      toast.error('Please login to express interest');
      navigate('/login');
      return;
    }
    setInterestModal({ isOpen: true, message: '' });
  };

  const submitInterest = async () => {
    try {
      await marketplaceService.expressInterest(id, interestModal.message);
      toast.success('Interest expressed! The seller will contact you soon.');
      setInterestModal({ isOpen: false, message: '' });
    } catch (error) {
      console.error('Error expressing interest:', error);
      toast.error(error.response?.data?.message || 'Failed to express interest');
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: listing.title,
          text: listing.description,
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

  const handleReport = () => {
    if (!isAuthenticated) {
      toast.error('Please login to report this listing');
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
      await marketplaceService.reportListing(id, reportModal.reason);
      toast.success('Listing reported successfully');
      setReportModal({ isOpen: false, reason: '' });
    } catch (error) {
      console.error('Error reporting listing:', error);
      toast.error(error.response?.data?.message || 'Failed to report listing');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this listing?')) {
      return;
    }

    try {
      await marketplaceService.deleteListing(id);
      toast.success('Listing deleted successfully');
      navigate('/marketplace');
    } catch (error) {
      console.error('Error deleting listing:', error);
      toast.error(error.response?.data?.message || 'Failed to delete listing');
    }
  };

  const handleMarkAsSold = async () => {
    try {
      await marketplaceService.markAsSold(id);
      toast.success('Listing marked as sold');
      fetchListing();
    } catch (error) {
      console.error('Error marking as sold:', error);
      toast.error(error.response?.data?.message || 'Failed to mark as sold');
    }
  };

  const handleMarkAsAvailable = async () => {
    try {
      await marketplaceService.markAsAvailable(id);
      toast.success('Listing marked as available');
      fetchListing();
    } catch (error) {
      console.error('Error marking as available:', error);
      toast.error(error.response?.data?.message || 'Failed to mark as available');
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Alert variant="danger" className="mb-4">
            {error}
          </Alert>
          <Button
            leftIcon={<IoArrowBack />}
            onClick={() => navigate('/marketplace')}
          >
            Back to Marketplace
          </Button>
        </div>
      </div>
    );
  }

  if (!listing) {
    return null;
  }

  const isOwner = user?._id === listing.seller?._id;
  const isSold = listing.status === 'sold';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          leftIcon={<IoArrowBack />}
          onClick={() => navigate('/marketplace')}
          className="mb-6"
        >
          Back to Marketplace
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Images */}
            <Card>
              {listing.images && listing.images.length > 0 ? (
                <>
                  {/* Main Image */}
                  <div className="relative">
                    <img
                      src={listing.images[selectedImage]}
                      alt={listing.title}
                      className={`w-full h-96 object-contain bg-gray-100 dark:bg-gray-700 rounded-lg ${isSold ? 'opacity-60' : ''}`}
                    />
                    {isSold && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Badge variant="danger" size="lg">
                          SOLD
                        </Badge>
                      </div>
                    )}
                  </div>

                  {/* Thumbnail Gallery */}
                  {listing.images.length > 1 && (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mt-4">
                      {listing.images.map((image, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedImage(index)}
                          className={`relative h-20 rounded-lg overflow-hidden border-2 transition-all ${
                            selectedImage === index
                              ? 'border-primary-500'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                          }`}
                        >
                          <img
                            src={image}
                            alt={`${listing.title} ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="h-96 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                  <span className="text-gray-400">No images available</span>
                </div>
              )}
            </Card>

            {/* Details */}
            <Card>
              <Card.Header>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <Card.Title>{listing.title}</Card.Title>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <Badge variant="primary">{listing.category}</Badge>
                      <Badge variant="secondary">{listing.condition}</Badge>
                      {listing.negotiable && (
                        <Badge variant="info">Negotiable</Badge>
                      )}
                    </div>
                  </div>
                </div>
              </Card.Header>
              
              <Card.Content>
                {/* Price */}
                <div className="mb-6">
                  <span className="text-4xl font-bold text-primary-600 dark:text-primary-400">
                    {formatCurrency(listing.price)}
                  </span>
                  {listing.negotiable && (
                    <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                      (Negotiable)
                    </span>
                  )}
                </div>

                {/* Description */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Description
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                    {listing.description}
                  </p>
                </div>

                {/* Location */}
                {listing.location && (
                  <div className="flex items-center text-gray-600 dark:text-gray-400 mt-4">
                    <IoLocationOutline className="text-xl mr-2" />
                    <span>{listing.location}</span>
                  </div>
                )}

                {/* Posted Date */}
                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mt-2">
                  <IoTimeOutline className="mr-1" />
                  Posted {formatRelativeTime(listing.createdAt)}
                </div>
              </Card.Content>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Seller Info */}
            <Card>
              <Card.Header>
                <Card.Title>Seller Information</Card.Title>
              </Card.Header>
              <Card.Content>
                <Link
                  to={`/profile/${listing.seller?._id}`}
                  className="flex items-center gap-3 hover:opacity-80"
                >
                  <Avatar
                    src={listing.seller?.avatar}
                    name={listing.seller?.name}
                    size="lg"
                  />
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {listing.seller?.name}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {listing.seller?.branch} • {listing.seller?.year}
                    </div>
                  </div>
                </Link>
              </Card.Content>
            </Card>

            {/* Actions */}
            <Card>
              <Card.Content>
                <div className="space-y-3">
                  {isOwner ? (
                    <>
                      {/* Owner Actions */}
                      <Button
                        variant="outline"
                        leftIcon={<IoPencilOutline />}
                        fullWidth
                        onClick={() => navigate(`/marketplace/edit/${id}`)}
                      >
                        Edit Listing
                      </Button>
                      
                      {!isSold ? (
                        <Button
                          variant="success"
                          leftIcon={<IoCheckmarkCircle />}
                          fullWidth
                          onClick={handleMarkAsSold}
                        >
                          Mark as Sold
                        </Button>
                      ) : (
                        <Button
                          variant="secondary"
                          leftIcon={<IoCloseCircle />}
                          fullWidth
                          onClick={handleMarkAsAvailable}
                        >
                          Mark as Available
                        </Button>
                      )}

                      <Button
                        variant="danger"
                        leftIcon={<IoTrashOutline />}
                        fullWidth
                        onClick={handleDelete}
                      >
                        Delete Listing
                      </Button>
                    </>
                  ) : (
                    <>
                      {/* Buyer Actions */}
                      {!isSold && (
                        <Button
                          variant="primary"
                          fullWidth
                          onClick={handleInterest}
                        >
                          I'm Interested
                        </Button>
                      )}

                      <Button
                        variant="outline"
                        leftIcon={<IoShareSocialOutline />}
                        fullWidth
                        onClick={handleShare}
                      >
                        Share
                      </Button>

                      <Button
                        variant="ghost"
                        leftIcon={<IoFlagOutline />}
                        fullWidth
                        onClick={handleReport}
                      >
                        Report Listing
                      </Button>
                    </>
                  )}
                </div>
              </Card.Content>
            </Card>
          </div>
        </div>
      </div>

      {/* Interest Modal */}
      <Modal
        isOpen={interestModal.isOpen}
        onClose={() => setInterestModal({ isOpen: false, message: '' })}
        title="Express Interest"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Send a message to the seller expressing your interest.
          </p>
          <Textarea
            label="Message (Optional)"
            placeholder="Hi, I'm interested in this item..."
            value={interestModal.message}
            onChange={(e) => setInterestModal({ ...interestModal, message: e.target.value })}
            rows={4}
          />
          <div className="flex gap-3">
            <Button onClick={submitInterest}>Send Interest</Button>
            <Button
              variant="outline"
              onClick={() => setInterestModal({ isOpen: false, message: '' })}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {/* Report Modal */}
      <Modal
        isOpen={reportModal.isOpen}
        onClose={() => setReportModal({ isOpen: false, reason: '' })}
        title="Report Listing"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Please provide a reason for reporting this listing.
          </p>
          <Textarea
            label="Reason"
            placeholder="e.g., Inappropriate content, spam, fraud..."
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

export default ListingDetails;
