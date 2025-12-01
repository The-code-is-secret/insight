/**
 * Admin Dashboard Page
 * Overview of admin statistics and quick actions
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IoPersonOutline,
  IoDocumentTextOutline,
  IoBookOutline,
  IoStarOutline,
  IoFlagOutline,
  IoTrendingUpOutline
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Card } from '@components/common/Card';
import { Button } from '@components/common/Button';
import { Badge } from '@components/common/Badge';
import { Loading } from '@components/common/Loading';
import adminService from '@services/adminService';
import toast from 'react-hot-toast';

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalNotes: 0,
    totalPosts: 0,
    totalReviews: 0,
    pendingApprovals: 0,
    activeReports: 0,
    newUsersToday: 0,
    newContentToday: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await adminService.getDashboardStats();
      setStats(response.data.stats);
      setRecentActivity(response.data.recentActivity);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, change, color }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
          {change && (
            <div className="flex items-center gap-1 mt-2">
              <IoTrendingUpOutline className="text-green-500" />
              <span className="text-sm text-green-500">+{change} today</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg bg-${color}-100 dark:bg-${color}-900`}>
          <Icon className={`text-2xl text-${color}-600 dark:text-${color}-400`} />
        </div>
      </div>
    </Card>
  );

  if (loading) {
    return <Loading />;
  }

  return (
    <Container className="py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Admin Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage and monitor platform activities
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={IoPersonOutline}
          title="Total Users"
          value={stats.totalUsers}
          change={stats.newUsersToday}
          color="blue"
        />
        <StatCard
          icon={IoDocumentTextOutline}
          title="Total Notes"
          value={stats.totalNotes}
          color="green"
        />
        <StatCard
          icon={IoBookOutline}
          title="Total Posts"
          value={stats.totalPosts}
          color="purple"
        />
        <StatCard
          icon={IoStarOutline}
          title="Total Reviews"
          value={stats.totalReviews}
          color="yellow"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Pending Approvals */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Pending Approvals
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Content waiting for review
              </p>
            </div>
            <Badge variant="warning" size="lg">
              {stats.pendingApprovals}
            </Badge>
          </div>
          <Button
            onClick={() => navigate('/admin/approvals')}
            className="w-full"
          >
            Review Pending Items
          </Button>
        </Card>

        {/* Active Reports */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Active Reports
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                User reports to review
              </p>
            </div>
            <Badge variant="danger" size="lg">
              {stats.activeReports}
            </Badge>
          </div>
          <Button
            onClick={() => navigate('/admin/reports')}
            variant="danger"
            className="w-full"
            icon={IoFlagOutline}
          >
            View Reports
          </Button>
        </Card>
      </div>

      {/* Management Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/admin/users')}>
          <div className="flex items-center gap-3 mb-3">
            <IoPersonOutline className="text-2xl text-blue-600 dark:text-blue-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              User Management
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Manage users, roles, and permissions
          </p>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/admin/content')}>
          <div className="flex items-center gap-3 mb-3">
            <IoDocumentTextOutline className="text-2xl text-green-600 dark:text-green-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Content Moderation
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Review and moderate user content
          </p>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/admin/analytics')}>
          <div className="flex items-center gap-3 mb-3">
            <IoTrendingUpOutline className="text-2xl text-purple-600 dark:text-purple-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Analytics
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            View platform analytics and insights
          </p>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Recent Activity
        </h2>
        {recentActivity.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-400 text-center py-4">
            No recent activity
          </p>
        ) : (
          <div className="space-y-3">
            {recentActivity.map((activity, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary-500" />
                  <div>
                    <p className="text-gray-900 dark:text-white font-medium">
                      {activity.action}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {activity.user} • {activity.time}
                    </p>
                  </div>
                </div>
                <Badge variant="primary">{activity.type}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </Container>
  );
};

export default AdminDashboard;
