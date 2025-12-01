/**
 * StudyGroupCard Component
 * Display study group information in card format
 */

import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  IoPeopleOutline,
  IoCalendarOutline,
  IoBookOutline,
  IoLockClosedOutline
} from 'react-icons/io5';
import { Avatar } from '@components/common/Avatar';
import { Badge } from '@components/common/Badge';
import { Button } from '@components/common/Button';
import { formatRelativeTime } from '@utils/formatters';

export const StudyGroupCard = ({ group, onJoin }) => {
  const isMember = group.isMember;
  const isFull = group.memberCount >= group.maxMembers;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <Link
            to={`/study-groups/${group._id}`}
            className="text-xl font-semibold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400"
          >
            {group.name}
          </Link>
          
          {/* Badges */}
          <div className="flex flex-wrap gap-2 mt-2">
            <Badge variant="primary">{group.subject}</Badge>
            {group.isPrivate && (
              <Badge variant="secondary">
                <IoLockClosedOutline className="mr-1" />
                Private
              </Badge>
            )}
            {isFull && <Badge variant="danger">Full</Badge>}
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
        {group.description}
      </p>

      {/* Meta Info */}
      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
        <div className="flex items-center gap-1">
          <IoPeopleOutline />
          <span>{group.memberCount}/{group.maxMembers} members</span>
        </div>
        <span>•</span>
        <div className="flex items-center gap-1">
          <IoCalendarOutline />
          <span>Created {formatRelativeTime(group.createdAt)}</span>
        </div>
      </div>

      {/* Creator & Members Preview */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Created by</span>
          <Link
            to={`/profile/${group.creator._id}`}
            className="flex items-center gap-2 hover:opacity-80"
          >
            <Avatar src={group.creator.avatar} alt={group.creator.name} size="sm" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {group.creator.name}
            </span>
          </Link>
        </div>

        {/* Join Button */}
        {!isMember && (
          <Button
            size="sm"
            onClick={() => onJoin(group._id)}
            disabled={isFull}
          >
            {isFull ? 'Full' : 'Join Group'}
          </Button>
        )}
        {isMember && (
          <Badge variant="success">Member</Badge>
        )}
      </div>
    </div>
  );
};

StudyGroupCard.propTypes = {
  group: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    subject: PropTypes.string.isRequired,
    isPrivate: PropTypes.bool,
    memberCount: PropTypes.number.isRequired,
    maxMembers: PropTypes.number.isRequired,
    isMember: PropTypes.bool,
    creator: PropTypes.shape({
      _id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      avatar: PropTypes.string
    }).isRequired,
    createdAt: PropTypes.string.isRequired
  }).isRequired,
  onJoin: PropTypes.func.isRequired
};

export default StudyGroupCard;
