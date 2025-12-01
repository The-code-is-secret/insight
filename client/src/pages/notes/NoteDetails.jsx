import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  IoArrowBack,
  IoDownloadOutline,
  IoThumbsUpOutline,
  IoThumbsUp,
  IoEyeOutline,
  IoCalendarOutline,
  IoPersonOutline,
  IoFlagOutline,
  IoShareSocialOutline,
} from 'react-icons/io5';
import { MainLayout, Container } from '@components/layout';
import { Card, Badge, Avatar, Button, Loading, Alert } from '@components/common';
import { notesService } from '@services/notesService';
import { useAuth } from '@hooks/useAuth';
import { formatDate } from '@utils/dateHelpers';
import { formatFileSize } from '@utils/formatters';

function NoteDetails() {
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [voting, setVoting] = useState(false);

  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    fetchNoteDetails();
  }, [id]);

  const fetchNoteDetails = async () => {
    try {
      setLoading(true);
      const response = await notesService.getNoteById(id);
      setNote(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load note details');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to vote');
      navigate('/login');
      return;
    }

    try {
      setVoting(true);
      await notesService.voteNote(id);
      toast.success('Voted successfully!');
      fetchNoteDetails();
    } catch (error) {
      toast.error('Failed to vote');
    } finally {
      setVoting(false);
    }
  };

  const handleDownload = async () => {
    try {
      setDownloading(true);
      await notesService.downloadNote(id);
      toast.success('Download started!');
      fetchNoteDetails();
    } catch (error) {
      toast.error('Failed to download note');
    } finally {
      setDownloading(false);
    }
  };

  const handleReport = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to report');
      navigate('/login');
      return;
    }

    try {
      await notesService.reportNote(id, 'Inappropriate content');
      toast.success('Note reported successfully');
    } catch (error) {
      toast.error('Failed to report note');
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: note?.title,
        text: note?.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <Container>
          <Loading fullScreen text="Loading note details..." />
        </Container>
      </MainLayout>
    );
  }

  if (error || !note) {
    return (
      <MainLayout>
        <Container>
          <Alert variant="danger" className="my-8">
            {error || 'Note not found'}
          </Alert>
          <Button
            variant="outline"
            leftIcon={<IoArrowBack />}
            onClick={() => navigate('/notes')}
          >
            Back to Notes
          </Button>
        </Container>
      </MainLayout>
    );
  }

  const isOwner = user?._id === note.uploadedBy?._id;

  return (
    <MainLayout>
      <Container>
        {/* Back Button */}
        <Button
          variant="ghost"
          leftIcon={<IoArrowBack />}
          onClick={() => navigate('/notes')}
          className="mb-6"
        >
          Back to Notes
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              {/* Header */}
              <div className="mb-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                      {note.title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="primary">{note.subject}</Badge>
                      {note.examType && <Badge variant="default">{note.examType}</Badge>}
                      {note.semester && <Badge variant="default">Sem {note.semester}</Badge>}
                      {note.approvalStatus === 'approved' && (
                        <Badge variant="success">Approved</Badge>
                      )}
                    </div>
                  </div>
                </div>

                {note.description && (
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    {note.description}
                  </p>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 py-4 border-y border-gray-200 dark:border-gray-700">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400 mb-1">
                    <IoEyeOutline className="w-5 h-5" />
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">
                      {note.views || 0}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Views</p>
                </div>

                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400 mb-1">
                    <IoDownloadOutline className="w-5 h-5" />
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">
                      {note.downloads || 0}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Downloads</p>
                </div>

                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400 mb-1">
                    {note.hasVoted ? (
                      <IoThumbsUp className="w-5 h-5 text-primary-600" />
                    ) : (
                      <IoThumbsUpOutline className="w-5 h-5" />
                    )}
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">
                      {note.upvotes || 0}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Upvotes</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-6">
                <Button
                  variant="primary"
                  leftIcon={<IoDownloadOutline />}
                  onClick={handleDownload}
                  loading={downloading}
                  size="lg"
                >
                  Download ({formatFileSize(note.fileSize)})
                </Button>

                <Button
                  variant={note.hasVoted ? 'outline' : 'outline'}
                  leftIcon={note.hasVoted ? <IoThumbsUp /> : <IoThumbsUpOutline />}
                  onClick={handleVote}
                  loading={voting}
                  size="lg"
                >
                  {note.hasVoted ? 'Upvoted' : 'Upvote'}
                </Button>

                <Button
                  variant="ghost"
                  leftIcon={<IoShareSocialOutline />}
                  onClick={handleShare}
                  size="lg"
                >
                  Share
                </Button>

                {!isOwner && (
                  <Button
                    variant="ghost"
                    leftIcon={<IoFlagOutline />}
                    onClick={handleReport}
                    size="lg"
                  >
                    Report
                  </Button>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* File Info */}
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                File Information
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Filename</p>
                  <p className="font-medium text-gray-900 dark:text-white break-all">
                    {note.fileName || 'document.pdf'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">File Size</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {formatFileSize(note.fileSize)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Year</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {note.year}
                  </p>
                </div>
              </div>
            </Card>

            {/* Uploader Info */}
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Uploaded By
              </h3>
              <div
                className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                onClick={() => navigate(`/profile/${note.uploadedBy?._id}`)}
              >
                <Avatar
                  src={note.uploadedBy?.avatar}
                  name={note.uploadedBy?.name}
                  size="lg"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white truncate">
                    {note.uploadedBy?.name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {note.uploadedBy?.branch} • {note.uploadedBy?.year}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <IoCalendarOutline className="w-4 h-4" />
                  <span>Uploaded {formatDate(note.uploadedAt, 'relative')}</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </Container>
    </MainLayout>
  );
}

export default NoteDetails;
