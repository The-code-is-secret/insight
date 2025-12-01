import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { IoCloudUploadOutline, IoTrashOutline } from 'react-icons/io5';
import { MainLayout, Container } from '@components/layout';
import { Button, Loading, EmptyState, Tabs } from '@components/common';
import { NoteCard } from '@components/notes';
import { notesService } from '@services/notesService';
import { useAuth } from '@hooks/useAuth';

function MyNotes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyNotes();
  }, [activeTab]);

  const fetchMyNotes = async () => {
    try {
      setLoading(true);
      const response = await notesService.getMyUploads();
      
      let filteredNotes = response.data;
      if (activeTab !== 'all') {
        filteredNotes = response.data.filter(
          (note) => note.approvalStatus === activeTab
        );
      }
      
      setNotes(filteredNotes);
    } catch (error) {
      toast.error('Failed to fetch your notes');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (noteId) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      await notesService.deleteNote(noteId);
      toast.success('Note deleted successfully');
      fetchMyNotes();
    } catch (error) {
      toast.error('Failed to delete note');
    }
  };

  const tabs = [
    { value: 'all', label: 'All', badge: notes.length },
    { value: 'approved', label: 'Approved' },
    { value: 'pending', label: 'Pending' },
    { value: 'rejected', label: 'Rejected' },
  ];

  return (
    <MainLayout>
      <Container>
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              My Notes
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage your uploaded notes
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

        {/* Tabs */}
        <Tabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          variant="line"
          className="mb-6"
        />

        {/* Notes Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Loading.SkeletonCard key={i} />
            ))}
          </div>
        ) : notes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notes.map((note) => (
              <div key={note._id} className="relative">
                <NoteCard note={note} />
                <div className="absolute top-4 right-4">
                  <Button
                    variant="danger"
                    size="sm"
                    leftIcon={<IoTrashOutline />}
                    onClick={() => handleDelete(note._id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={IoCloudUploadOutline}
            title="No notes uploaded yet"
            description="Start sharing your knowledge by uploading your first note!"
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
      </Container>
    </MainLayout>
  );
}

export default MyNotes;
