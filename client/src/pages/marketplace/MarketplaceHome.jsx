/**
 * MarketplaceHome Page
 * Browse and search marketplace listings
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { IoAddCircleOutline, IoStorefrontOutline } from 'react-icons/io5';
import { Button } from '@components/common/Button';
import { SearchInput } from '@components/common/SearchInput';
import { Pagination } from '@components/common/Pagination';
import { EmptyState } from '@components/common/EmptyState';
import { Loading } from '@components/common/Loading';
import { Modal } from '@components/common/Modal';
import { Textarea } from '@components/common/Textarea';
import { MarketplaceCard } from '@components/marketplace/MarketplaceCard';
import { MarketplaceFilters } from '@components/marketplace/MarketplaceFilters';
import { useAuth } from '@hooks/useAuth';
import { useDebounce } from '@hooks/useDebounce';
import marketplaceService from '@services/marketplaceService';

const MarketplaceHome = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    condition: '',
    minPrice: '',
    maxPrice: '',
    negotiable: false,
    sortBy: 'newest'
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });

  // Interest Modal State
  const [interestModal, setInterestModal] = useState({
    isOpen: false,
    listingId: null,
    message: ''
  });

  // Report Modal State
  const [reportModal, setReportModal] = useState({
    isOpen: false,
    listingId: null,
    reason: ''
  });

  const debouncedSearch = useDebounce(searchQuery, 500);

  useEffect(() => {
    fetchListings();
  }, [debouncedSearch, filters, pagination.page]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const params = {
        search: debouncedSearch,
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      };

      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === false) {
          delete params[key];
        }
      });

      const response = await marketplaceService.getListings(params);
      setListings(response.data.listings || response.data);
      setPagination(prev => ({
        ...prev,
        total: response.data.total || response.data.length,
        pages: response.data.pages || Math.ceil(response.data.length / prev.limit)
      }));
    } catch (error) {
      console.error('Error fetching listings:', error);
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleResetFilters = () => {
    setFilters({
      category: '',
      condition: '',
      minPrice: '',
      maxPrice: '',
      negotiable: false,
      sortBy: 'newest'
    });
    setSearchQuery('');
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInterest = (listingId) => {
    if (!isAuthenticated) {
      toast.error('Please login to express interest');
      navigate('/login');
      return;
    }

    setInterestModal({
      isOpen: true,
      listingId,
      message: ''
    });
  };

  const submitInterest = async () => {
    try {
      await marketplaceService.expressInterest(
        interestModal.listingId,
        interestModal.message
      );
      toast.success('Interest expressed! The seller will contact you soon.');
      setInterestModal({ isOpen: false, listingId: null, message: '' });
    } catch (error) {
      console.error('Error expressing interest:', error);
      toast.error(error.response?.data?.message || 'Failed to express interest');
    }
  };

  const handleReport = (listingId) => {
    if (!isAuthenticated) {
      toast.error('Please login to report a listing');
      navigate('/login');
      return;
    }

    setReportModal({
      isOpen: true,
      listingId,
      reason: ''
    });
  };

  const submitReport = async () => {
    if (!reportModal.reason.trim()) {
      toast.error('Please provide a reason for reporting');
      return;
    }

    try {
      await marketplaceService.reportListing(reportModal.listingId, reportModal.reason);
      toast.success('Listing reported successfully');
      setReportModal({ isOpen: false, listingId: null, reason: '' });
    } catch (error) {
      console.error('Error reporting listing:', error);
      toast.error(error.response?.data?.message || 'Failed to report listing');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Marketplace
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Buy, sell, or rent items within campus
            </p>
          </div>
          {isAuthenticated && (
            <Button
              leftIcon={<IoAddCircleOutline />}
              onClick={() => navigate('/marketplace/create')}
            >
              Create Listing
            </Button>
          )}
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <SearchInput
            placeholder="Search listings..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            onClear={() => handleSearch('')}
          />
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <MarketplaceFilters
              filters={filters}
              onChange={handleFilterChange}
              onReset={handleResetFilters}
            />
          </div>

          {/* Listings Grid */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Loading.SkeletonCard key={i} />
                ))}
              </div>
            ) : listings.length === 0 ? (
              <EmptyState
                icon={<IoStorefrontOutline className="text-6xl" />}
                title="No listings found"
                description={
                  searchQuery || Object.values(filters).some(v => v)
                    ? "Try adjusting your search or filters"
                    : "Be the first to create a listing!"
                }
                action={
                  isAuthenticated && (
                    <Button onClick={() => navigate('/marketplace/create')}>
                      Create Listing
                    </Button>
                  )
                }
              />
            ) : (
              <>
                {/* Results Count */}
                <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                  Showing {listings.length} of {pagination.total} listings
                </div>

                {/* Listings Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-6">
                  {listings.map((listing) => (
                    <MarketplaceCard
                      key={listing._id}
                      listing={listing}
                      onInterest={handleInterest}
                      onReport={handleReport}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="flex justify-center">
                    <Pagination
                      currentPage={pagination.page}
                      totalPages={pagination.pages}
                      onPageChange={handlePageChange}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Interest Modal */}
      <Modal
        isOpen={interestModal.isOpen}
        onClose={() => setInterestModal({ isOpen: false, listingId: null, message: '' })}
        title="Express Interest"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Send a message to the seller expressing your interest in this item.
          </p>
          <Textarea
            label="Message (Optional)"
            placeholder="Hi, I'm interested in this item..."
            value={interestModal.message}
            onChange={(e) => setInterestModal(prev => ({ ...prev, message: e.target.value }))}
            rows={4}
          />
          <div className="flex gap-3">
            <Button onClick={submitInterest}>
              Send Interest
            </Button>
            <Button
              variant="outline"
              onClick={() => setInterestModal({ isOpen: false, listingId: null, message: '' })}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {/* Report Modal */}
      <Modal
        isOpen={reportModal.isOpen}
        onClose={() => setReportModal({ isOpen: false, listingId: null, reason: '' })}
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
              onClick={() => setReportModal({ isOpen: false, listingId: null, reason: '' })}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MarketplaceHome;
