import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { IoAddOutline, IoCloudUploadOutline } from 'react-icons/io5';
import { MainLayout, Container } from '@components/layout';
import { Button, Loading, EmptyState, Pagination, SearchInput } from '@components/common';
import { NoteCard, NoteFilters } from '@components/notes';
import { notesService } from '@services/notesService';
import { useAuth } from '@hooks/useAuth';
import { useDebounce } from '@hooks/useDebounce';

function NotesHome() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    subject: '',
    examType: '',
    semester: '',
    sort: 'newest',
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
  });

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const debouncedSearch = useDebounce(searchQuery, 500);

  useEffect(() => {
    fetchNotes();
  }, [filters, debouncedSearch, pagination.currentPage]);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const params = {
        ...filters,
        search: debouncedSearch,
        page: pagination.currentPage,
        limit: 12,
      };

      const response = await notesService.getNotes(params);
      setNotes(response.data.notes);
      setPagination({
        currentPage: response.data.currentPage,
        totalPages: response.data.totalPages,
        total: response.data.total,
      });
    } catch (error) {
      toast.error('Failed to fetch notes');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (noteId) => {
    if (!isAuthenticated) {
      toast.error('Please login to vote');
      navigate('/login');
      return;
    }

    try {
      await notesService.voteNote(noteId);
      toast.success('Voted successfully!');
      fetchNotes();
    } catch (error) {
      toast.error('Failed to vote');
    }
  };

  const handleDownload = async (noteId) => {
    try {
      await notesService.downloadNote(noteId);
      toast.success('Download started!');
    } catch (error) {
      toast.error('Failed to download note');
    }
  };

  const handleReport = async (noteId) => {
    if (!isAuthenticated) {
      toast.error('Please login to report');
      navigate('/login');
      return;
    }

    try {
      await notesService.reportNote(noteId, 'Inappropriate content');
      toast.success('Note reported successfully');
    } catch (error) {
      toast.error('Failed to report note');
    }
  };

  const handleResetFilters = () => {
    setFilters({
      subject: '',
      examType: '',
      semester: '',
      sort: 'newest',
    });
    setSearchQuery('');
  };

  const handlePageChange = (page) => {
    setPagination((prev) => ({ ...prev, currentPage: page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MainLayout>
      <Container>
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Study Notes
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Browse and download notes shared by students
            </p>
          </div>

          <Button
            variant="primary"
            leftIcon={<IoCloudUploadOutline />}
            onClick={() => navigate('/notes/upload')}
          >
            Upload Notes
          </Button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery('')}
            placeholder="Search notes by title, subject..."
            loading={loading}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-20">
              <NoteFilters
                filters={filters}
                onChange={setFilters}
                onReset={handleResetFilters}
              />
            </div>
          </div>

          {/* Notes Grid */}
          <div className="lg:col-span-3">
            {/* Results Count */}
            {!loading && (
              <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                Found {pagination.total} {pagination.total === 1 ? 'note' : 'notes'}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Loading.SkeletonCard key={i} />
                ))}
              </div>
            ) : notes.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {notes.map((note) => (
                    <NoteCard
                      key={note._id}
                      note={note}
                      onVote={handleVote}
                      onDownload={handleDownload}
                      onReport={handleReport}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="mt-8 flex justify-center">
                    <Pagination
                      currentPage={pagination.currentPage}
                      totalPages={pagination.totalPages}
                      onPageChange={handlePageChange}
                    />
                  </div>
                )}
              </>
            ) : (
              <EmptyState
                icon={IoAddOutline}
                title="No notes found"
                description="Try adjusting your filters or be the first to upload notes for this subject!"
                action={
                  <Button
                    variant="primary"
                    leftIcon={<IoCloudUploadOutline />}
                    onClick={() => navigate('/notes/upload')}
                  >
                    Upload Notes
                  </Button>
                }
              />
            )}
          </div>
        </div>
      </Container>
    </MainLayout>
  );
}

export default NotesHome;
