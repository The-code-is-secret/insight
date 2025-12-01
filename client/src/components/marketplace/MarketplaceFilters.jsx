/**
 * MarketplaceFilters Component
 * Filter sidebar for marketplace listings
 */

import PropTypes from 'prop-types';
import { Select } from '@components/common/Select';
import { Button } from '@components/common/Button';
import { MARKETPLACE_CATEGORIES } from '@utils/constants';

export const MarketplaceFilters = ({ filters, onChange, onReset }) => {
  const categories = Object.entries(MARKETPLACE_CATEGORIES).map(([key, value]) => ({
    value: key.toLowerCase(),
    label: value
  }));

  const conditions = [
    { value: 'new', label: 'New' },
    { value: 'like-new', label: 'Like New' },
    { value: 'good', label: 'Good' },
    { value: 'fair', label: 'Fair' },
    { value: 'poor', label: 'Poor' }
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' }
  ];

  const handleChange = (field, value) => {
    onChange({
      ...filters,
      [field]: value
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 sticky top-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Filters
        </h3>
        {onReset && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
          >
            Reset
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {/* Category Filter */}
        <div>
          <Select
            label="Category"
            value={filters.category || ''}
            onChange={(e) => handleChange('category', e.target.value)}
            options={[
              { value: '', label: 'All Categories' },
              ...categories
            ]}
          />
        </div>

        {/* Condition Filter */}
        <div>
          <Select
            label="Condition"
            value={filters.condition || ''}
            onChange={(e) => handleChange('condition', e.target.value)}
            options={[
              { value: '', label: 'All Conditions' },
              ...conditions
            ]}
          />
        </div>

        {/* Price Range */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Price Range
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              placeholder="Min"
              value={filters.minPrice || ''}
              onChange={(e) => handleChange('minPrice', e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
            <input
              type="number"
              placeholder="Max"
              value={filters.maxPrice || ''}
              onChange={(e) => handleChange('maxPrice', e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
          </div>
        </div>

        {/* Negotiable Filter */}
        <div className="flex items-center">
          <input
            type="checkbox"
            id="negotiable"
            checked={filters.negotiable || false}
            onChange={(e) => handleChange('negotiable', e.target.checked)}
            className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
          />
          <label
            htmlFor="negotiable"
            className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Negotiable only
          </label>
        </div>

        {/* Sort By */}
        <div>
          <Select
            label="Sort By"
            value={filters.sortBy || 'newest'}
            onChange={(e) => handleChange('sortBy', e.target.value)}
            options={sortOptions}
          />
        </div>
      </div>
    </div>
  );
};

MarketplaceFilters.propTypes = {
  filters: PropTypes.shape({
    category: PropTypes.string,
    condition: PropTypes.string,
    minPrice: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    maxPrice: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    negotiable: PropTypes.bool,
    sortBy: PropTypes.string
  }).isRequired,
  onChange: PropTypes.func.isRequired,
  onReset: PropTypes.func
};

export default MarketplaceFilters;
