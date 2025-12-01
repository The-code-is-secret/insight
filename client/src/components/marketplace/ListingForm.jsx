/**
 * ListingForm Component
 * Form for creating and editing marketplace listings
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { IoCloseCircle, IoImageOutline } from 'react-icons/io5';
import { Input } from '@components/common/Input';
import { Textarea } from '@components/common/Textarea';
import { Select } from '@components/common/Select';
import { Button } from '@components/common/Button';
import { Checkbox } from '@components/common/Checkbox';
import { Progress } from '@components/common/Progress';
import { MARKETPLACE_CATEGORIES, MAX_IMAGE_SIZE } from '@utils/constants';
import marketplaceService from '@services/marketplaceService';

export const ListingForm = ({ listing = null, onSuccess }) => {
  const navigate = useNavigate();
  const isEdit = Boolean(listing);
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: listing || {
      title: '',
      description: '',
      price: '',
      category: '',
      condition: '',
      location: '',
      negotiable: false
    }
  });

  const [images, setImages] = useState(listing?.images || []);
  const [newImages, setNewImages] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);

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

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    const totalImages = images.length + newImages.length + files.length;

    if (totalImages > 5) {
      toast.error('Maximum 5 images allowed');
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

  const onSubmit = async (data) => {
    try {
      let listingData = {
        ...data,
        price: parseFloat(data.price),
        images: images // Keep existing images
      };

      let listingId;

      if (isEdit) {
        // Update existing listing
        await marketplaceService.updateListing(listing._id, listingData);
        listingId = listing._id;
        toast.success('Listing updated successfully!');
      } else {
        // Create new listing
        const response = await marketplaceService.createListing(listingData);
        listingId = response.data._id;
        toast.success('Listing created successfully!');
      }

      // Upload new images if any
      if (newImages.length > 0) {
        const imageFiles = newImages.map(img => img.file);
        await marketplaceService.uploadListingImages(
          listingId,
          imageFiles,
          (progress) => setUploadProgress(progress)
        );
      }

      // Cleanup preview URLs
      newImages.forEach(img => URL.revokeObjectURL(img.preview));

      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/marketplace');
      }
    } catch (error) {
      console.error('Error saving listing:', error);
      toast.error(error.response?.data?.message || 'Failed to save listing');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Title */}
      <Input
        label="Title"
        placeholder="e.g., iPhone 13 Pro - Excellent Condition"
        error={errors.title?.message}
        {...register('title', {
          required: 'Title is required',
          minLength: { value: 5, message: 'Title must be at least 5 characters' },
          maxLength: { value: 100, message: 'Title must be less than 100 characters' }
        })}
      />

      {/* Description */}
      <Textarea
        label="Description"
        placeholder="Provide detailed information about the item..."
        rows={6}
        maxLength={1000}
        showCount
        error={errors.description?.message}
        {...register('description', {
          required: 'Description is required',
          minLength: { value: 20, message: 'Description must be at least 20 characters' },
          maxLength: { value: 1000, message: 'Description must be less than 1000 characters' }
        })}
      />

      {/* Price and Category */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Price (₹)"
          type="number"
          placeholder="Enter price"
          error={errors.price?.message}
          {...register('price', {
            required: 'Price is required',
            min: { value: 1, message: 'Price must be at least ₹1' },
            max: { value: 1000000, message: 'Price must be less than ₹10,00,000' }
          })}
        />

        <Select
          label="Category"
          error={errors.category?.message}
          options={[
            { value: '', label: 'Select category' },
            ...categories
          ]}
          {...register('category', {
            required: 'Category is required'
          })}
        />
      </div>

      {/* Condition and Location */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Condition"
          error={errors.condition?.message}
          options={[
            { value: '', label: 'Select condition' },
            ...conditions
          ]}
          {...register('condition', {
            required: 'Condition is required'
          })}
        />

        <Input
          label="Location"
          placeholder="e.g., Hostel Block A"
          error={errors.location?.message}
          {...register('location')}
        />
      </div>

      {/* Negotiable */}
      <Checkbox
        label="Price is negotiable"
        {...register('negotiable')}
      />

      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Images (Maximum 5)
        </label>
        
        {/* Image Previews */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-4">
          {/* Existing Images */}
          {images.map((image, index) => (
            <div key={`existing-${index}`} className="relative group">
              <img
                src={image}
                alt={`Existing ${index + 1}`}
                className="w-full h-32 object-cover rounded-lg border-2 border-gray-300 dark:border-gray-600"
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
                className="w-full h-32 object-cover rounded-lg border-2 border-primary-500"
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

          {/* Upload Button */}
          {images.length + newImages.length < 5 && (
            <label className="w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary-500 dark:hover:border-primary-400 transition-colors">
              <IoImageOutline className="text-3xl text-gray-400 mb-2" />
              <span className="text-sm text-gray-500 dark:text-gray-400">Add Image</span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                multiple
                onChange={handleImageSelect}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Upload Progress */}
        {uploadProgress > 0 && uploadProgress < 100 && (
          <div className="mb-4">
            <Progress value={uploadProgress} size="sm" />
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Uploading images... {uploadProgress}%
            </p>
          </div>
        )}

        <p className="text-sm text-gray-500 dark:text-gray-400">
          Upload up to 5 images. Supported formats: JPEG, PNG, WebP (Max {MAX_IMAGE_SIZE / 1024 / 1024}MB each)
        </p>
      </div>

      {/* Submit Buttons */}
      <div className="flex gap-3">
        <Button
          type="submit"
          isLoading={isSubmitting}
          disabled={isSubmitting}
        >
          {isEdit ? 'Update Listing' : 'Create Listing'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate('/marketplace')}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

ListingForm.propTypes = {
  listing: PropTypes.object,
  onSuccess: PropTypes.func
};

export default ListingForm;
