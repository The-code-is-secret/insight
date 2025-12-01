/**
 * CreateGroupForm Component
 * Form to create a new study group
 */

import { useForm } from 'react-hook-form';
import PropTypes from 'prop-types';
import { Input } from '@components/common/Input';
import { Textarea } from '@components/common/Textarea';
import { Select } from '@components/common/Select';
import { Checkbox } from '@components/common/Checkbox';
import { Button } from '@components/common/Button';
import { SUBJECTS } from '@utils/constants';

export const CreateGroupForm = ({ onSubmit, initialValues = null, isSubmitting = false }) => {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues: initialValues || {
      name: '',
      description: '',
      subject: '',
      maxMembers: 10,
      isPrivate: false
    }
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Group Name */}
      <Input
        label="Group Name"
        placeholder="e.g., Data Structures Study Group"
        required
        error={errors.name?.message}
        {...register('name', {
          required: 'Group name is required',
          minLength: { value: 3, message: 'Name must be at least 3 characters' },
          maxLength: { value: 100, message: 'Name must be less than 100 characters' }
        })}
      />

      {/* Description */}
      <Textarea
        label="Description"
        placeholder="Describe the purpose and goals of this study group..."
        rows={4}
        required
        maxLength={500}
        showCount
        error={errors.description?.message}
        {...register('description', {
          required: 'Description is required',
          minLength: { value: 20, message: 'Description must be at least 20 characters' },
          maxLength: { value: 500, message: 'Description must be less than 500 characters' }
        })}
      />

      {/* Subject */}
      <Select
        label="Subject"
        required
        error={errors.subject?.message}
        {...register('subject', {
          required: 'Subject is required'
        })}
        options={[
          { value: '', label: 'Select a subject...' },
          ...SUBJECTS.map(subject => ({
            value: subject,
            label: subject
          }))
        ]}
      />

      {/* Max Members */}
      <Input
        type="number"
        label="Maximum Members"
        placeholder="10"
        required
        min={2}
        max={50}
        helperText="Set a limit for the number of members (2-50)"
        error={errors.maxMembers?.message}
        {...register('maxMembers', {
          required: 'Maximum members is required',
          min: { value: 2, message: 'Minimum 2 members required' },
          max: { value: 50, message: 'Maximum 50 members allowed' },
          valueAsNumber: true
        })}
      />

      {/* Privacy Setting */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
        <Checkbox
          label="Make this a private group"
          helperText="Private groups require approval to join"
          {...register('isPrivate')}
        />
      </div>

      {/* Guidelines */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 dark:text-blue-200 mb-2">
          Group Guidelines
        </h4>
        <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1 list-disc list-inside">
          <li>Be respectful and supportive of all members</li>
          <li>Stay on topic and relevant to the subject</li>
          <li>Share helpful resources and collaborate actively</li>
          <li>No spam or promotional content</li>
        </ul>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-3">
        <Button
          type="submit"
          isLoading={isSubmitting}
          disabled={isSubmitting}
        >
          {initialValues ? 'Update Group' : 'Create Group'}
        </Button>
      </div>
    </form>
  );
};

CreateGroupForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  initialValues: PropTypes.object,
  isSubmitting: PropTypes.bool
};

export default CreateGroupForm;
