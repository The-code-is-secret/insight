import PropTypes from 'prop-types';
import { Select, Button } from '@components/common';
import { SUBJECTS, EXAM_TYPES, SEMESTERS, APPROVAL_STATUS } from '@utils/constants';

function NoteFilters({ filters, onChange, onReset, showAdminFilters = false }) {
  const handleChange = (field, value) => {
    onChange({ ...filters, [field]: value });
  };

  const subjectOptions = [
    { value: '', label: 'All Subjects' },
    ...Object.entries(SUBJECTS).map(([key, value]) => ({
      value: key,
      label: value,
    })),
  ];

  const examTypeOptions = [
    { value: '', label: 'All Types' },
    ...Object.entries(EXAM_TYPES).map(([key, value]) => ({
      value: key,
      label: value,
    })),
  ];

  const semesterOptions = [
    { value: '', label: 'All Semesters' },
    ...Object.entries(SEMESTERS).map(([key, value]) => ({
      value: key,
      label: value,
    })),
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'downloads', label: 'Most Downloaded' },
  ];

  const statusOptions = [
    { value: '', label: 'All Status' },
    ...Object.entries(APPROVAL_STATUS).map(([key, value]) => ({
      value: key,
      label: value,
    })),
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Filters
        </h3>
        <Button variant="ghost" size="sm" onClick={onReset}>
          Reset
        </Button>
      </div>

      <div className="space-y-4">
        <Select
          label="Subject"
          options={subjectOptions}
          value={filters.subject || ''}
          onChange={(e) => handleChange('subject', e.target.value)}
          fullWidth
        />

        <Select
          label="Exam Type"
          options={examTypeOptions}
          value={filters.examType || ''}
          onChange={(e) => handleChange('examType', e.target.value)}
          fullWidth
        />

        <Select
          label="Semester"
          options={semesterOptions}
          value={filters.semester || ''}
          onChange={(e) => handleChange('semester', e.target.value)}
          fullWidth
        />

        <Select
          label="Sort By"
          options={sortOptions}
          value={filters.sort || 'newest'}
          onChange={(e) => handleChange('sort', e.target.value)}
          fullWidth
        />

        {showAdminFilters && (
          <Select
            label="Status"
            options={statusOptions}
            value={filters.status || ''}
            onChange={(e) => handleChange('status', e.target.value)}
            fullWidth
          />
        )}
      </div>
    </div>
  );
}

NoteFilters.propTypes = {
  filters: PropTypes.shape({
    subject: PropTypes.string,
    examType: PropTypes.string,
    semester: PropTypes.string,
    sort: PropTypes.string,
    status: PropTypes.string,
  }).isRequired,
  onChange: PropTypes.func.isRequired,
  onReset: PropTypes.func.isRequired,
  showAdminFilters: PropTypes.bool,
};

export default NoteFilters;
