/**
 * StudyGroupDetails Page
 * View study group details, members, and chat
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  IoArrowBack,
  IoPeopleOutline,
  IoCreateOutline,
  IoExitOutline,
  IoCalendarOutline,
  IoLockClosedOutline
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Button } from '@components/common/Button';
import { Tabs } from '@components/common/Tabs';
import { Loading } from '@components/common/Loading';
import { Avatar } from '@components/common/Avatar';
import { Badge } from '@components/common/Badge';
import { Modal } from '@components/common/Modal';
import { GroupChat } from '@components/study-groups/GroupChat';
import { useAuth } from '@hooks/useAuth';
import studyGroupService from '@services/studyGroupService';
import toast from 'react-hot-toast';
import { formatDate } from '@utils/formatters';

export const StudyGroupDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('chat');
  const [leaveModal, setLeaveModal] = useState(false);

  useEffect(() => {
    fetchGroup();
  }, [id]);

  const fetchGroup = async () => {
    try {
      setLoading(true);
      const response = await studyGroupService.getGroupById(id);
      setGroup(response.data);
    } catch (error) {
      console.error('Error fetching group:', error);
      toast.error('Failed to load group');
      navigate('/study-groups');
    } finally {
      setLoading(false);
    }
  };

  const handleLeave = async () => {
    try {
      await studyGroupService.leaveGroup(id);
      toast.success('Left the group');
      navigate('/study-groups');
    } catch (error) {
      console.error('Error leaving group:', error);
      toast.error('Failed to leave group');
    }
  };

  const isCreator = user && group && user._id === group.creator._id;
  const isMember = user && group && group.members.some(m => m._id === user._id);

  if (loading) {
    return (
      <Container className="py-8">
        <div className="flex justify-center py-12">
          <Loading size="lg" />
        </div>
      </Container>
    );
  }

  if (!group) return null;

  const tabs = [
    { id: 'chat', label: 'Chat' },
    { id: 'members', label: `Members (${group.members.length})` },
    { id: 'about', label: 'About' }
  ];

  return (
    <Container className="py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate('/study-groups')}
        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6"
      >
        <IoArrowBack />
        <span>Back to Study Groups</span>
      </button>

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {group.name}
              </h1>
              {group.isPrivate && (
                <Badge variant="secondary">
                  <IoLockClosedOutline className="mr-1" />
                  Private
                </Badge>
              )}
            </div>
            <Badge variant="primary">{group.subject}</Badge>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            {isCreator && (
              <Link to={`/study-groups/edit/${group._id}`}>
                <Button variant="outline" size="sm">
                  <IoCreateOutline className="mr-1" />
                  Edit
                </Button>
              </Link>
            )}
            {isMember && !isCreator && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLeaveModal(true)}
              >
                <IoExitOutline className="mr-1" />
                Leave Group
              </Button>
            )}
          </div>
        </div>

        <p className="text-gray-600 dark:text-gray-400 mb-4">
          {group.description}
        </p>

        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <IoPeopleOutline />
            <span>{group.members.length}/{group.maxMembers} members</span>
          </div>
          <span>•</span>
          <div className="flex items-center gap-1">
            <IoCalendarOutline />
            <span>Created {formatDate(group.createdAt)}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        className="mb-6"
      />

      {/* Content */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm">
        {activeTab === 'chat' && isMember && (
          <GroupChat groupId={group._id} />
        )}

        {activeTab === 'chat' && !isMember && (
          <div className="p-8 text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Join this group to access the chat
            </p>
          </div>
        )}

        {activeTab === 'members' && (
          <div className="p-6">
            <div className="space-y-4">
              {group.members.map(member => (
                <div
                  key={member._id}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <Link
                    to={`/profile/${member._id}`}
                    className="flex items-center gap-3 hover:opacity-80"
                  >
                    <Avatar
                      src={member.avatar}
                      alt={member.name}
                      size="md"
                    />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {member.name}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {member.branch} • {member.year}
                      </p>
                    </div>
                  </Link>
                  {member._id === group.creator._id && (
                    <Badge variant="primary">Creator</Badge>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                About This Group
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {group.description}
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Created By
              </h3>
              <Link
                to={`/profile/${group.creator._id}`}
                className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:opacity-80 w-fit"
              >
                <Avatar
                  src={group.creator.avatar}
                  alt={group.creator.name}
                  size="md"
                />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {group.creator.name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {group.creator.branch} • {group.creator.year}
                  </p>
                </div>
              </Link>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Group Info
              </h3>
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-gray-600 dark:text-gray-400">Subject:</dt>
                  <dd className="font-medium text-gray-900 dark:text-white">{group.subject}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600 dark:text-gray-400">Privacy:</dt>
                  <dd className="font-medium text-gray-900 dark:text-white">
                    {group.isPrivate ? 'Private' : 'Public'}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600 dark:text-gray-400">Created:</dt>
                  <dd className="font-medium text-gray-900 dark:text-white">
                    {formatDate(group.createdAt)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </div>

      {/* Leave Confirmation Modal */}
      <Modal
        isOpen={leaveModal}
        onClose={() => setLeaveModal(false)}
        title="Leave Study Group"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Are you sure you want to leave this study group? You won't have access to group chat and resources anymore.
          </p>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setLeaveModal(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleLeave}>
              Leave Group
            </Button>
          </div>
        </div>
      </Modal>
    </Container>
  );
};

export default StudyGroupDetails;
