/**
 * CreateListing Page
 * Create a new marketplace listing
 */

import { IoStorefrontOutline } from 'react-icons/io5';
import { Card } from '@components/common/Card';
import { Container } from '@components/layout/Container';
import { ListingForm } from '@components/marketplace/ListingForm';

const CreateListing = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <Container size="default">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-primary-100 dark:bg-primary-900 rounded-full">
              <IoStorefrontOutline className="text-5xl text-primary-600 dark:text-primary-400" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Create Listing
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            List an item for sale, rent, or giveaway
          </p>
        </div>

        {/* Form */}
        <div className="max-w-3xl mx-auto">
          <Card>
            <Card.Content>
              <ListingForm />
            </Card.Content>
          </Card>
        </div>
      </Container>
    </div>
  );
};

export default CreateListing;
