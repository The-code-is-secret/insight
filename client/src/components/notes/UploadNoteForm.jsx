import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { Input, Textarea, Select, Button, Alert } from '@components/common';
import FileUploader from '@components/common/FileUploader';
import { notesService } from '@services/notesService';
import { SUBJECTS, EXAM_TYPES, SEMESTERS } from '@utils/constants';
import { MAX_FILE_SIZE } from '@utils/constants';

function UploadNoteForm() {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const subjectOptions = Object.entries(SUBJECTS).map(([key, value]) => ({
    value: key,
    label: value,
  }));

  const examTypeOptions = Object.entries(EXAM_TYPES).map(([key, value]) => ({
    value: key,
    label: value,
  }));

  const semesterOptions = Object.entries(SEMESTERS).map(([key, value]) => ({
    value: key,
    label: value,
  }));

  const handleFileUpload = async (selectedFile, onProgress) => {
    setFile(selectedFile);
    return Promise.resolve();
  };

  const onSubmit = async (data) => {
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    try {
      setUploading(true);
      setError('');

      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('subject', data.subject);
      formData.append('examType', data.examType);
      formData.append('semester', data.semester);
      formData.append('year', data.year);

      await notesService.uploadNote(formData, (progress) => {
        setUploadProgress(progress);
      });

      toast.success('Note uploaded successfully! It will be reviewed by admins.');
      navigate('/notes');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload note. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <Alert variant="danger" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Input
        label="Title"
        placeholder="e.g., Calculus Mid-Sem Notes 2024"
        error={errors.title?.message}
        fullWidth
        {...register('title', {
          required: 'Title is required',
          minLength: {
            value: 5,
            message: 'Title must be at least 5 characters',
          },
        })}
      />

      <Textarea
        label="Description"
        placeholder="Brief description of the content..."
        rows={4}
        maxLength={500}
        showCount
        error={errors.description?.message}
        fullWidth
        {...register('description', {
          maxLength: {
            value: 500,
            message: 'Description must be less than 500 characters',
          },
        })}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Subject"
          placeholder="Select subject"
          options={subjectOptions}
          error={errors.subject?.message}
          fullWidth
          {...register('subject', {
            required: 'Subject is required',
          })}
        />

        <Select
          label="Exam Type"
          placeholder="Select exam type"
          options={examTypeOptions}
          error={errors.examType?.message}
          fullWidth
          {...register('examType', {
            required: 'Exam type is required',
          })}
        />

        <Select
          label="Semester"
          placeholder="Select semester"
          options={semesterOptions}
          error={errors.semester?.message}
          fullWidth
          {...register('semester', {
            required: 'Semester is required',
          })}
        />

        <Input
          label="Year"
          type="number"
          placeholder="e.g., 2024"
          error={errors.year?.message}
          fullWidth
          {...register('year', {
            required: 'Year is required',
            min: {
              value: 2000,
              message: 'Year must be after 2000',
            },
            max: {
              value: new Date().getFullYear(),
              message: 'Year cannot be in the future',
            },
          })}
        />
      </div>

      <FileUploader
        accept=".pdf,.doc,.docx"
        maxSize={MAX_FILE_SIZE.NOTES}
        maxFiles={1}
        onUpload={handleFileUpload}
        label="Upload File"
        helperText="PDF, DOC, or DOCX (Max 50MB)"
      />

      {uploadProgress > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">Uploading...</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {uploadProgress}%
            </span>
          </div>
          <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-600 transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate('/notes')}
          disabled={uploading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={uploading}
          disabled={!file}
        >
          Upload Note
        </Button>
      </div>

      <div className="text-sm text-gray-600 dark:text-gray-400 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
        <p className="font-medium text-blue-900 dark:text-blue-300 mb-2">
          📝 Note Guidelines:
        </p>
        <ul className="list-disc list-inside space-y-1">
          <li>Ensure the content is original or properly attributed</li>
          <li>Files will be reviewed by admins before being published</li>
          <li>Upload clear and legible documents only</li>
          <li>Respect copyright and intellectual property rights</li>
        </ul>
      </div>
    </form>
  );
}

export default UploadNoteForm;
