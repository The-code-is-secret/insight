/**
 * MyListings Page
 * Manage user's marketplace listings
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { IoAddCircleOutline, IoStorefrontOutline } from 'react-icons/io5';
import { Button } from '@components/common/Button';
import { Tabs } from '@components/common/Tabs';
import { EmptyState } from '@components/common/EmptyState';
import { Loading } from '@components/common/Loading';
import { Badge } from '@components/common/Badge';
import { MarketplaceCard } from '@components/marketplace/MarketplaceCard';
import marketplaceService from '@services/marketplaceService';

const MyListings = () => {
  const navigate = useNavigate();
  
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchMyListings();
  }, []);

  const fetchMyListings = async () => {
    try {
      setLoading(true);
      const response = await marketplaceService.getMyListings();
      setListings(response.data);
    } catch (error) {
      console.error('Error fetching my listings:', error);
      toast.error('Failed to load your listings');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (listingId) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) {
      return;
    }

    try {
      await marketplaceService.deleteListing(listingId);
      toast.success('Listing deleted successfully');
      fetchMyListings();
    } catch (error) {
      console.error('Error deleting listing:', error);
      toast.error(error.response?.data?.message || 'Failed to delete listing');
    }
  };

  const handleEdit = (listing) => {
    navigate(`/marketplace/edit/${listing._id}`);
  };

  const filteredListings = listings.filter(listing => {
    if (activeTab === 'all') return true;
    if (activeTab === 'active') return listing.status === 'active';
    if (activeTab === 'sold') return listing.status === 'sold';
    return true;
  });

  const tabs = [
    {
      id: 'all',
      label: 'All',
      badge: listings.length
    },
    {
      id: 'active',
      label: 'Active',
      badge: listings.filter(l => l.status === 'active').length
    },
    {
      id: 'sold',
      label: 'Sold',
      badge: listings.filter(l => l.status === 'sold').length
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              My Listings
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage your marketplace listings
            </p>
          </div>
          <Button
            leftIcon={<IoAddCircleOutline />}
            onClick={() => navigate('/marketplace/create')}
          >
            Create Listing
          </Button>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <Tabs
            tabs={tabs}
            activeTab={activeTab}
            onChange={setActiveTab}
            variant="line"
          />
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Loading.SkeletonCard key={i} />
            ))}
          </div>
        ) : filteredListings.length === 0 ? (
          <EmptyState
            icon={<IoStorefrontOutline className="text-6xl" />}
            title={
              activeTab === 'all'
                ? "No listings yet"
                : activeTab === 'active'
                ? "No active listings"
                : "No sold listings"
            }
            description={
              activeTab === 'all'
                ? "Create your first listing to get started"
                : activeTab === 'active'
                ? "You don't have any active listings at the moment"
                : "You haven't sold any items yet"
            }
            action={
              activeTab === 'all' && (
                <Button
                  leftIcon={<IoAddCircleOutline />}
                  onClick={() => navigate('/marketplace/create')}
                >
                  Create Listing
                </Button>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((listing) => (
              <MarketplaceCard
                key={listing._id}
                listing={listing}
                onEdit={handleEdit}
                onDelete={handleDelete}
                showActions={true}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyListings;
