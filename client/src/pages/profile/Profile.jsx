/**
 * Profile Page
 * View user profile with activity and contributions
 */

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  IoCreateOutline,
  IoLocationOutline,
  IoCalendarOutline,
  IoMailOutline,
  IoLogoGithub,
  IoLogoLinkedin,
  IoLogoTwitter
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Avatar } from '@components/common/Avatar';
import { Button } from '@components/common/Button';
import { Badge } from '@components/common/Badge';
import { Tabs } from '@components/common/Tabs';
import { Loading } from '@components/common/Loading';
import { Card } from '@components/common/Card';
import { useAuth } from '@hooks/useAuth';
import userService from '@services/userService';
import toast from 'react-hot-toast';
import { formatDate } from '@utils/formatters';

export const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('activity');
  const [stats, setStats] = useState(null);

  const isOwnProfile = currentUser && currentUser._id === id;

  useEffect(() => {
    fetchProfile();
    fetchStats();
  }, [id]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await userService.getUserProfile(id);
      setUser(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await userService.getUserStats(id);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  if (loading) {
    return (
      <Container className="py-8">
        <div className="flex justify-center py-12">
          <Loading size="lg" />
        </div>
      </Container>
    );
  }

  if (!user) return null;

  const tabs = [
    { id: 'activity', label: 'Activity' },
    { id: 'notes', label: `Notes (${stats?.notesCount || 0})` },
    { id: 'posts', label: `Posts (${stats?.postsCount || 0})` },
    { id: 'reviews', label: `Reviews (${stats?.reviewsCount || 0})` }
  ];

  return (
    <Container className="py-8">
      {/* Profile Header */}
      <Card className="mb-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Avatar */}
          <Avatar src={user.avatar} alt={user.name} size="2xl" />

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {user.name}
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  {user.branch} • {user.year}
                </p>
              </div>
              {isOwnProfile && (
                <Link to="/profile/edit">
                  <Button variant="outline" size="sm">
                    <IoCreateOutline className="mr-1" />
                    Edit Profile
                  </Button>
                </Link>
              )}
            </div>

            {user.bio && (
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                {user.bio}
              </p>
            )}

            <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
              {user.email && (
                <div className="flex items-center gap-2">
                  <IoMailOutline />
                  <span>{user.email}</span>
                </div>
              )}
              {user.location && (
                <div className="flex items-center gap-2">
                  <IoLocationOutline />
                  <span>{user.location}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <IoCalendarOutline />
                <span>Joined {formatDate(user.createdAt)}</span>
              </div>
            </div>

            {/* Social Links */}
            {(user.socialLinks?.github || user.socialLinks?.linkedin || user.socialLinks?.twitter) && (
              <div className="flex gap-3">
                {user.socialLinks.github && (
                  <a
                    href={user.socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                  >
                    <IoLogoGithub className="text-2xl" />
                  </a>
                )}
                {user.socialLinks.linkedin && (
                  <a
                    href={user.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                  >
                    <IoLogoLinkedin className="text-2xl" />
                  </a>
                )}
                {user.socialLinks.twitter && (
                  <a
                    href={user.socialLinks.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                  >
                    <IoLogoTwitter className="text-2xl" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.notesCount}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Notes</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.postsCount}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Posts</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.reviewsCount}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Reviews</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.contributionsCount}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Contributions</p>
            </div>
          </div>
        )}
      </Card>

      {/* Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} className="mb-6" />

      {/* Content based on active tab */}
      <div>
        {activeTab === 'activity' && (
          <Card>
            <p className="text-center text-gray-600 dark:text-gray-400 py-8">
              Recent activity will be shown here
            </p>
          </Card>
        )}
        {activeTab === 'notes' && (
          <Card>
            <p className="text-center text-gray-600 dark:text-gray-400 py-8">
              User's notes will be shown here
            </p>
          </Card>
        )}
        {activeTab === 'posts' && (
          <Card>
            <p className="text-center text-gray-600 dark:text-gray-400 py-8">
              User's posts will be shown here
            </p>
          </Card>
        )}
        {activeTab === 'reviews' && (
          <Card>
            <p className="text-center text-gray-600 dark:text-gray-400 py-8">
              User's reviews will be shown here
            </p>
          </Card>
        )}
      </div>
    </Container>
  );
};

export default Profile;
