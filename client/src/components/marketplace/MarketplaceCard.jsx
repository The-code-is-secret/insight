/**
 * MarketplaceCard Component
 * Displays a single marketplace listing in a card format
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  IoImageOutline,
  IoLocationOutline,
  IoTimeOutline,
  IoEllipsisVertical,
  IoPricetagOutline
} from 'react-icons/io5';
import { Badge } from '@components/common/Badge';
import { Avatar } from '@components/common/Avatar';
import { Dropdown } from '@components/common/Dropdown';
import { formatCurrency, formatRelativeTime } from '@utils/formatters';

export const MarketplaceCard = ({ listing, onInterest, onReport, onEdit, onDelete, showActions = true }) => {
  const [imageError, setImageError] = useState(false);

  const getCategoryColor = (category) => {
    const colors = {
      books: 'primary',
      electronics: 'secondary',
      furniture: 'success',
      clothing: 'warning',
      sports: 'info',
      other: 'default'
    };
    return colors[category] || 'default';
  };

  const getConditionColor = (condition) => {
    const colors = {
      new: 'success',
      'like-new': 'primary',
      good: 'info',
      fair: 'warning',
      poor: 'danger'
    };
    return colors[condition] || 'default';
  };

  const getConditionLabel = (condition) => {
    const labels = {
      new: 'New',
      'like-new': 'Like New',
      good: 'Good',
      fair: 'Fair',
      poor: 'Poor'
    };
    return labels[condition] || condition;
  };

  const primaryImage = listing.images?.[0] || null;
  const isOwner = listing.isOwner;
  const isSold = listing.status === 'sold';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow duration-200 overflow-hidden">
      {/* Image Section */}
      <Link to={`/marketplace/${listing._id}`} className="block relative">
        <div className="relative h-48 bg-gray-100 dark:bg-gray-700">
          {primaryImage && !imageError ? (
            <img
              src={primaryImage}
              alt={listing.title}
              className={`w-full h-full object-cover ${isSold ? 'opacity-60' : ''}`}
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <IoImageOutline className="text-6xl text-gray-400 dark:text-gray-500" />
            </div>
          )}
          
          {/* Sold Badge */}
          {isSold && (
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40">
              <Badge variant="danger" size="lg">
                SOLD
              </Badge>
            </div>
          )}

          {/* Image Count Badge */}
          {listing.images && listing.images.length > 1 && (
            <div className="absolute bottom-2 right-2 bg-black bg-opacity-60 text-white px-2 py-1 rounded text-xs">
              <IoImageOutline className="inline mr-1" />
              {listing.images.length}
            </div>
          )}
        </div>
      </Link>

      {/* Content Section */}
      <div className="p-4">
        {/* Header with Title and Actions */}
        <div className="flex items-start justify-between mb-2">
          <Link to={`/marketplace/${listing._id}`} className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 line-clamp-2">
              {listing.title}
            </h3>
          </Link>
          
          {showActions && !isSold && (
            <Dropdown
              trigger={
                <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                  <IoEllipsisVertical className="text-gray-500" />
                </button>
              }
            >
              {isOwner ? (
                <>
                  {onEdit && (
                    <Dropdown.Item onClick={() => onEdit(listing)}>
                      Edit Listing
                    </Dropdown.Item>
                  )}
                  {onDelete && (
                    <Dropdown.Item onClick={() => onDelete(listing._id)}>
                      Delete Listing
                    </Dropdown.Item>
                  )}
                </>
              ) : (
                <>
                  {onInterest && (
                    <Dropdown.Item onClick={() => onInterest(listing._id)}>
                      Express Interest
                    </Dropdown.Item>
                  )}
                  {onReport && (
                    <Dropdown.Item onClick={() => onReport(listing._id)}>
                      Report Listing
                    </Dropdown.Item>
                  )}
                </>
              )}
            </Dropdown>
          )}
        </div>

        {/* Price */}
        <div className="mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {formatCurrency(listing.price)}
            </span>
            {listing.negotiable && (
              <Badge variant="info" size="sm">
                Negotiable
              </Badge>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
          {listing.description}
        </p>

        {/* Badges */}
        <div className="flex flex-wrap gap-2 mb-3">
          <Badge variant={getCategoryColor(listing.category)} size="sm">
            {listing.category}
          </Badge>
          <Badge variant={getConditionColor(listing.condition)} size="sm">
            {getConditionLabel(listing.condition)}
          </Badge>
        </div>

        {/* Location */}
        {listing.location && (
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-3">
            <IoLocationOutline className="mr-1" />
            {listing.location}
          </div>
        )}

        {/* Footer with Seller Info and Date */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
          <Link
            to={`/profile/${listing.seller?._id}`}
            className="flex items-center gap-2 hover:opacity-80"
          >
            <Avatar
              src={listing.seller?.avatar}
              name={listing.seller?.name}
              size="sm"
            />
            <div className="text-sm">
              <div className="font-medium text-gray-900 dark:text-white">
                {listing.seller?.name}
              </div>
            </div>
          </Link>

          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
            <IoTimeOutline className="mr-1" />
            {formatRelativeTime(listing.createdAt)}
          </div>
        </div>

        {/* Interest Button for Non-owners */}
        {!isOwner && !isSold && onInterest && (
          <button
            onClick={() => onInterest(listing._id)}
            className="w-full mt-3 flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
          >
            <IoPricetagOutline />
            I'm Interested
          </button>
        )}
      </div>
    </div>
  );
};

MarketplaceCard.propTypes = {
  listing: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    category: PropTypes.string.isRequired,
    condition: PropTypes.string.isRequired,
    images: PropTypes.arrayOf(PropTypes.string),
    location: PropTypes.string,
    negotiable: PropTypes.bool,
    status: PropTypes.string,
    isOwner: PropTypes.bool,
    seller: PropTypes.shape({
      _id: PropTypes.string,
      name: PropTypes.string,
      avatar: PropTypes.string
    }),
    createdAt: PropTypes.string.isRequired
  }).isRequired,
  onInterest: PropTypes.func,
  onReport: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  showActions: PropTypes.bool
};

export default MarketplaceCard;
