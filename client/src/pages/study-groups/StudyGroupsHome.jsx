/**
 * StudyGroupsHome Page
 * Browse and search study groups
 */

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  IoAddCircleOutline,
  IoSearchOutline,
  IoPeopleOutline
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { SearchInput } from '@components/common/SearchInput';
import { Button } from '@components/common/Button';
import { Select } from '@components/common/Select';
import { Tabs } from '@components/common/Tabs';
import { Loading } from '@components/common/Loading';
import { EmptyState } from '@components/common/EmptyState';
import { Pagination } from '@components/common/Pagination';
import { Modal } from '@components/common/Modal';
import { StudyGroupCard } from '@components/study-groups/StudyGroupCard';
import { useAuth } from '@hooks/useAuth';
import studyGroupService from '@services/studyGroupService';
import toast from 'react-hot-toast';
import { SUBJECTS } from '@utils/constants';

const GROUPS_PER_PAGE = 12;

export const StudyGroupsHome = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [joinModal, setJoinModal] = useState({ isOpen: false, groupId: null });

  useEffect(() => {
    fetchGroups();
  }, [searchQuery, selectedSubject, activeTab, currentPage]);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const response = await studyGroupService.getGroups({
        search: searchQuery,
        subject: selectedSubject,
        filter: activeTab,
        page: currentPage,
        limit: GROUPS_PER_PAGE
      });
      setGroups(response.data.groups);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching groups:', error);
      toast.error('Failed to load groups');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (groupId) => {
    if (!user) {
      toast.error('Please login to join groups');
      navigate('/login');
      return;
    }

    setJoinModal({ isOpen: true, groupId });
  };

  const confirmJoin = async () => {
    try {
      await studyGroupService.joinGroup(joinModal.groupId);
      toast.success('Successfully joined the group!');
      setJoinModal({ isOpen: false, groupId: null });
      fetchGroups();
    } catch (error) {
      console.error('Error joining group:', error);
      toast.error(error.response?.data?.message || 'Failed to join group');
    }
  };

  const tabs = [
    { id: 'all', label: 'All Groups' },
    { id: 'my-groups', label: 'My Groups' },
    { id: 'recommended', label: 'Recommended' }
  ];

  return (
    <Container className="py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Study Groups
          </h1>
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            Join or create study groups to collaborate with peers
          </p>
        </div>
        {user && (
          <Link to="/study-groups/create">
            <Button>
              <IoAddCircleOutline className="text-xl mr-2" />
              Create Group
            </Button>
          </Link>
        )}
      </div>

      {/* Tabs */}
      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={(tab) => {
          setActiveTab(tab);
          setCurrentPage(1);
        }}
        className="mb-6"
      />

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <SearchInput
          placeholder="Search study groups..."
          onSearch={(q) => {
            setSearchQuery(q);
            setCurrentPage(1);
          }}
          className="max-w-2xl"
        />

        <Select
          value={selectedSubject}
          onChange={(e) => {
            setSelectedSubject(e.target.value);
            setCurrentPage(1);
          }}
          options={[
            { value: '', label: 'All Subjects' },
            ...SUBJECTS.map(subject => ({
              value: subject,
              label: subject
            }))
          ]}
          className="w-64"
        />
      </div>

      {/* Groups Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loading size="lg" />
        </div>
      ) : groups.length === 0 ? (
        <EmptyState
          icon={activeTab === 'my-groups' ? IoPeopleOutline : IoSearchOutline}
          title={
            activeTab === 'my-groups'
              ? "You haven't joined any groups yet"
              : "No study groups found"
          }
          description={
            activeTab === 'my-groups'
              ? "Join existing groups or create your own"
              : searchQuery || selectedSubject
              ? "Try adjusting your search or filters"
              : "Be the first to create a study group!"
          }
          action={
            user && (
              <Link to="/study-groups/create">
                <Button>
                  <IoAddCircleOutline className="text-xl mr-2" />
                  Create Study Group
                </Button>
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map(group => (
              <StudyGroupCard
                key={group._id}
                group={group}
                onJoin={handleJoin}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </>
      )}

      {/* Join Confirmation Modal */}
      <Modal
        isOpen={joinModal.isOpen}
        onClose={() => setJoinModal({ isOpen: false, groupId: null })}
        title="Join Study Group"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Are you sure you want to join this study group? You'll be able to access group discussions and resources.
          </p>
          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={() => setJoinModal({ isOpen: false, groupId: null })}
            >
              Cancel
            </Button>
            <Button onClick={confirmJoin}>
              Join Group
            </Button>
          </div>
        </div>
      </Modal>
    </Container>
  );
};

export default StudyGroupsHome;
