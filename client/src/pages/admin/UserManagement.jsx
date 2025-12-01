/**
 * User Management Page
 * Admin page to manage users
 */

import { useState, useEffect } from 'react';
import {
  IoPersonOutline,
  IoSearchOutline,
  IoFilterOutline,
  IoBanOutline,
  IoCheckmarkCircleOutline,
  IoTrashOutline
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Card } from '@components/common/Card';
import { Input } from '@components/common/Input';
import { Select } from '@components/common/Select';
import { Button } from '@components/common/Button';
import { Avatar } from '@components/common/Avatar';
import { Badge } from '@components/common/Badge';
import { Loading } from '@components/common/Loading';
import { Modal } from '@components/common/Modal';
import { Pagination } from '@components/common/Pagination';
import adminService from '@services/adminService';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { BRANCHES, YEARS } from '@utils/constants';

export const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    role: '',
    branch: '',
    year: '',
    status: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  });
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionType, setActionType] = useState(''); // ban, unban, delete, role

  useEffect(() => {
    fetchUsers();
  }, [searchQuery, filters, pagination.page]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await adminService.getUsers({
        search: searchQuery,
        ...filters,
        page: pagination.page,
        limit: pagination.limit
      });
      setUsers(response.data.users);
      setPagination({
        ...pagination,
        total: response.data.total,
        totalPages: response.data.totalPages
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (user, type) => {
    setSelectedUser(user);
    setActionType(type);
    setActionModalOpen(true);
  };

  const executeAction = async () => {
    try {
      switch (actionType) {
        case 'ban':
          await adminService.banUser(selectedUser._id);
          toast.success('User banned successfully');
          break;
        case 'unban':
          await adminService.unbanUser(selectedUser._id);
          toast.success('User unbanned successfully');
          break;
        case 'delete':
          await adminService.deleteUser(selectedUser._id);
          toast.success('User deleted successfully');
          break;
        default:
          break;
      }
      setActionModalOpen(false);
      fetchUsers();
    } catch (error) {
      console.error('Error executing action:', error);
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  const getRoleColor = (role) => {
    const colors = {
      admin: 'red',
      moderator: 'purple',
      user: 'blue'
    };
    return colors[role] || 'gray';
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'green',
      banned: 'red',
      suspended: 'yellow'
    };
    return colors[status] || 'gray';
  };

  if (loading && users.length === 0) {
    return <Loading />;
  }

  return (
    <Container className="py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
          <IoPersonOutline className="text-2xl text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            User Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {pagination.total} total users
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={IoSearchOutline}
          />
          <Select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            options={[
              { value: '', label: 'All Roles' },
              { value: 'user', label: 'User' },
              { value: 'moderator', label: 'Moderator' },
              { value: 'admin', label: 'Admin' }
            ]}
          />
          <Select
            value={filters.branch}
            onChange={(e) => setFilters({ ...filters, branch: e.target.value })}
            options={[
              { value: '', label: 'All Branches' },
              ...Object.entries(BRANCHES).map(([key, value]) => ({
                value: key,
                label: value
              }))
            ]}
          />
          <Select
            value={filters.year}
            onChange={(e) => setFilters({ ...filters, year: e.target.value })}
            options={[
              { value: '', label: 'All Years' },
              ...YEARS.map(year => ({ value: year, label: year }))
            ]}
          />
          <Select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            options={[
              { value: '', label: 'All Status' },
              { value: 'active', label: 'Active' },
              { value: 'banned', label: 'Banned' },
              { value: 'suspended', label: 'Suspended' }
            ]}
          />
        </div>
      </Card>

      {/* Users Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">
                  User
                </th>
                <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">
                  Branch/Year
                </th>
                <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">
                  Role
                </th>
                <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">
                  Status
                </th>
                <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">
                  Joined
                </th>
                <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr
                  key={user._id}
                  className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <Avatar src={user.avatar} alt={user.name} size="md" />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {user.name}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-gray-900 dark:text-white">
                      {BRANCHES[user.branch]}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {user.year}
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={getRoleColor(user.role)}>
                      {user.role}
                    </Badge>
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={getStatusColor(user.status)}>
                      {user.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                    {formatDistanceToNow(new Date(user.createdAt), {
                      addSuffix: true
                    })}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      {user.status === 'active' ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAction(user, 'ban')}
                          icon={IoBanOutline}
                        >
                          Ban
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAction(user, 'unban')}
                          icon={IoCheckmarkCircleOutline}
                        >
                          Unban
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleAction(user, 'delete')}
                        icon={IoTrashOutline}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-6">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(page) => setPagination({ ...pagination, page })}
          />
        </div>
      </Card>

      {/* Action Confirmation Modal */}
      <Modal
        isOpen={actionModalOpen}
        onClose={() => setActionModalOpen(false)}
        title={`${actionType.charAt(0).toUpperCase() + actionType.slice(1)} User`}
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Are you sure you want to {actionType} {selectedUser?.name}?
          </p>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setActionModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant={actionType === 'delete' ? 'danger' : 'primary'}
              onClick={executeAction}
            >
              Confirm
            </Button>
          </div>
        </div>
      </Modal>
    </Container>
  );
};

export default UserManagement;
