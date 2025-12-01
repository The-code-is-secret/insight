import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { 
  IoDocumentTextOutline, 
  IoDownloadOutline, 
  IoEyeOutline,
  IoThumbsUpOutline,
  IoThumbsUp,
  IoFlagOutline,
  IoCheckmarkCircle,
} from 'react-icons/io5';
import { Card, Badge, Avatar, Button, Dropdown } from '@components/common';
import { formatDate } from '@utils/dateHelpers';
import { formatFileSize } from '@utils/formatters';

function NoteCard({ note, onVote, onDownload, onReport }) {
  const isApproved = note.approvalStatus === 'approved';
  const hasVoted = note.hasVoted;

  const handleVote = (e) => {
    e.preventDefault();
    if (onVote) onVote(note._id);
  };

  const handleDownload = (e) => {
    e.preventDefault();
    if (onDownload) onDownload(note._id);
  };

  const handleReport = () => {
    if (onReport) onReport(note._id);
  };

  const getSubjectBadgeColor = (subject) => {
    const colors = {
      'Mathematics': 'primary',
      'Physics': 'secondary',
      'Chemistry': 'success',
      'Computer Science': 'info',
      'Electronics': 'warning',
    };
    return colors[subject] || 'default';
  };

  return (
    <Card hover className="group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <Link 
            to={`/notes/${note._id}`}
            className="block group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2">
              {note.title}
            </h3>
          </Link>
          
          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Badge variant={getSubjectBadgeColor(note.subject)}>
              {note.subject}
            </Badge>
            {note.examType && (
              <Badge variant="default">
                {note.examType}
              </Badge>
            )}
            {note.semester && (
              <span>Semester {note.semester}</span>
            )}
            {note.year && (
              <span>• {note.year}</span>
            )}
          </div>
        </div>

        {isApproved && (
          <div className="flex-shrink-0 ml-2">
            <IoCheckmarkCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>
        )}
      </div>

      {note.description && (
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
          {note.description}
        </p>
      )}

      {/* File Info */}
      <div className="flex items-center gap-4 mb-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
        <IoDocumentTextOutline className="w-6 h-6 text-gray-400" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
            {note.fileName || 'Document.pdf'}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {formatFileSize(note.fileSize)}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <IoEyeOutline className="w-4 h-4" />
            <span>{note.views || 0}</span>
          </div>
          <div className="flex items-center gap-1">
            <IoDownloadOutline className="w-4 h-4" />
            <span>{note.downloads || 0}</span>
          </div>
          <div className="flex items-center gap-1">
            {hasVoted ? (
              <IoThumbsUp className="w-4 h-4 text-primary-600" />
            ) : (
              <IoThumbsUpOutline className="w-4 h-4" />
            )}
            <span className={hasVoted ? 'text-primary-600 dark:text-primary-400' : ''}>
              {note.upvotes || 0}
            </span>
          </div>
        </div>

        <Link 
          to={`/profile/${note.uploadedBy?._id}`}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <Avatar 
            src={note.uploadedBy?.avatar} 
            name={note.uploadedBy?.name}
            size="xs"
          />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {note.uploadedBy?.name}
          </span>
        </Link>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button
          variant="outline"
          size="sm"
          leftIcon={hasVoted ? <IoThumbsUp /> : <IoThumbsUpOutline />}
          onClick={handleVote}
          className="flex-1"
        >
          {hasVoted ? 'Upvoted' : 'Upvote'}
        </Button>
        
        <Button
          variant="primary"
          size="sm"
          leftIcon={<IoDownloadOutline />}
          onClick={handleDownload}
          className="flex-1"
        >
          Download
        </Button>

        <Dropdown
          align="right"
          trigger={
            <Button variant="ghost" size="sm">
              •••
            </Button>
          }
        >
          <Dropdown.Item icon={IoFlagOutline} onClick={handleReport}>
            Report
          </Dropdown.Item>
        </Dropdown>
      </div>

      {/* Upload Date */}
      <div className="mt-3 text-xs text-gray-500 dark:text-gray-400 text-center">
        Uploaded {formatDate(note.uploadedAt, 'relative')}
      </div>
    </Card>
  );
}

NoteCard.propTypes = {
  note: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    subject: PropTypes.string.isRequired,
    examType: PropTypes.string,
    semester: PropTypes.number,
    year: PropTypes.number,
    fileName: PropTypes.string,
    fileSize: PropTypes.number,
    views: PropTypes.number,
    downloads: PropTypes.number,
    upvotes: PropTypes.number,
    hasVoted: PropTypes.bool,
    approvalStatus: PropTypes.string,
    uploadedBy: PropTypes.shape({
      _id: PropTypes.string,
      name: PropTypes.string,
      avatar: PropTypes.string,
    }),
    uploadedAt: PropTypes.string,
  }).isRequired,
  onVote: PropTypes.func,
  onDownload: PropTypes.func,
  onReport: PropTypes.func,
};

export default NoteCard;
