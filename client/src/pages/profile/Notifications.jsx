/**
 * Notifications Page
 * Display and manage user notifications
 */

import { useState, useEffect } from 'react';
import {
  IoNotificationsOutline,
  IoCheckmarkDoneOutline,
  IoFilterOutline,
  IoTrashOutline
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Card } from '@components/common/Card';
import { Button } from '@components/common/Button';
import { Avatar } from '@components/common/Avatar';
import { Badge } from '@components/common/Badge';
import { Loading } from '@components/common/Loading';
import { Empty } from '@components/common/Empty';
import { Tabs } from '@components/common/Tabs';
import notificationService from '@services/notificationService';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread, read
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    fetchNotifications();
  }, [filter]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationService.getNotifications({ filter });
      setNotifications(response.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(
        notifications.map((notif) =>
          notif._id === id ? { ...notif, read: true } : notif
        )
      );
    } catch (error) {
      console.error('Error marking as read:', error);
      toast.error('Failed to mark as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(notifications.map((notif) => ({ ...notif, read: true })));
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Error marking all as read:', error);
      toast.error('Failed to mark all as read');
    }
  };

  const deleteNotification = async (id) => {
    try {
      await notificationService.deleteNotification(id);
      setNotifications(notifications.filter((notif) => notif._id !== id));
      toast.success('Notification deleted');
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast.error('Failed to delete notification');
    }
  };

  const deleteSelected = async () => {
    try {
      await notificationService.deleteNotifications(selectedIds);
      setNotifications(
        notifications.filter((notif) => !selectedIds.includes(notif._id))
      );
      setSelectedIds([]);
      toast.success('Selected notifications deleted');
    } catch (error) {
      console.error('Error deleting notifications:', error);
      toast.error('Failed to delete notifications');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    setSelectedIds(notifications.map((notif) => notif._id));
  };

  const deselectAll = () => {
    setSelectedIds([]);
  };

  const getNotificationIcon = (type) => {
    // Return appropriate icon based on notification type
    return <IoNotificationsOutline className="text-xl" />;
  };

  const getNotificationColor = (type) => {
    const colors = {
      like: 'red',
      comment: 'blue',
      follow: 'green',
      message: 'purple',
      system: 'gray'
    };
    return colors[type] || 'gray';
  };

  const tabs = [
    { id: 'all', label: 'All', count: notifications.length },
    {
      id: 'unread',
      label: 'Unread',
      count: notifications.filter((n) => !n.read).length
    },
    {
      id: 'read',
      label: 'Read',
      count: notifications.filter((n) => n.read).length
    }
  ];

  if (loading) {
    return <Loading />;
  }

  return (
    <Container className="py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
            <IoNotificationsOutline className="text-2xl text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Notifications
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {notifications.filter((n) => !n.read).length} unread notifications
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {selectedIds.length > 0 && (
            <Button variant="outline" onClick={deleteSelected} icon={IoTrashOutline}>
              Delete Selected
            </Button>
          )}
          <Button variant="outline" onClick={markAllAsRead} icon={IoCheckmarkDoneOutline}>
            Mark All Read
          </Button>
        </div>
      </div>

      <Card className="mb-6">
        <Tabs tabs={tabs} activeTab={filter} onTabChange={setFilter} />
      </Card>

      {notifications.length > 0 && (
        <div className="flex gap-2 mb-4">
          <Button size="sm" variant="outline" onClick={selectAll}>
            Select All
          </Button>
          {selectedIds.length > 0 && (
            <Button size="sm" variant="outline" onClick={deselectAll}>
              Deselect All
            </Button>
          )}
        </div>
      )}

      {notifications.length === 0 ? (
        <Empty
          icon={IoNotificationsOutline}
          title="No notifications"
          description={
            filter === 'unread'
              ? "You don't have any unread notifications"
              : filter === 'read'
              ? "You don't have any read notifications"
              : "You don't have any notifications yet"
          }
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <Card
              key={notification._id}
              className={`${
                !notification.read ? 'bg-primary-50 dark:bg-primary-900/10' : ''
              } transition-colors`}
            >
              <div className="flex items-start gap-4">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(notification._id)}
                  onChange={() => toggleSelect(notification._id)}
                  className="mt-1 rounded"
                />
                <div
                  className={`p-2 rounded-lg bg-${getNotificationColor(
                    notification.type
                  )}-100 dark:bg-${getNotificationColor(notification.type)}-900`}
                >
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        {notification.sender && (
                          <Avatar
                            src={notification.sender.avatar}
                            alt={notification.sender.name}
                            size="sm"
                          />
                        )}
                        <p className="font-medium text-gray-900 dark:text-white">
                          {notification.title}
                        </p>
                        {!notification.read && (
                          <Badge variant="primary" size="sm">
                            New
                          </Badge>
                        )}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        {formatDistanceToNow(new Date(notification.createdAt), {
                          addSuffix: true
                        })}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {!notification.read && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => markAsRead(notification._id)}
                        >
                          Mark Read
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deleteNotification(notification._id)}
                        icon={IoTrashOutline}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Container>
  );
};

export default Notifications;
