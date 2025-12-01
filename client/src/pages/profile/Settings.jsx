/**
 * Settings Page
 * Account settings and preferences
 */

import { useState } from 'react';
import { IoSettingsOutline, IoTrashOutline } from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Card } from '@components/common/Card';
import { Input } from '@components/common/Input';
import { Button } from '@components/common/Button';
import { Checkbox } from '@components/common/Checkbox';
import { Modal } from '@components/common/Modal';
import { useAuth } from '@hooks/useAuth';
import { useTheme } from '@hooks/useTheme';
import userService from '@services/userService';
import toast from 'react-hot-toast';

export const Settings = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    noteComments: true,
    postLikes: true,
    newFollowers: true,
    studyGroupMessages: true,
    marketplaceMessages: true,
    weeklyDigest: true
  });
  const [privacySettings, setPrivacySettings] = useState({
    profileVisibility: 'public',
    showEmail: false,
    showActivity: true
  });

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      setLoading(true);
      await userService.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      toast.success('Password changed successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationChange = (key) => {
    setNotificationSettings({
      ...notificationSettings,
      [key]: !notificationSettings[key]
    });
  };

  const saveNotificationSettings = async () => {
    try {
      setLoading(true);
      await userService.updateNotificationSettings(notificationSettings);
      toast.success('Notification settings updated!');
    } catch (error) {
      console.error('Error updating notification settings:', error);
      toast.error('Failed to update notification settings');
    } finally {
      setLoading(false);
    }
  };

  const savePrivacySettings = async () => {
    try {
      setLoading(true);
      await userService.updatePrivacySettings(privacySettings);
      toast.success('Privacy settings updated!');
    } catch (error) {
      console.error('Error updating privacy settings:', error);
      toast.error('Failed to update privacy settings');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setLoading(true);
      await userService.deleteAccount();
      toast.success('Account deleted successfully');
      logout();
    } catch (error) {
      console.error('Error deleting account:', error);
      toast.error('Failed to delete account');
    } finally {
      setLoading(false);
      setDeleteModalOpen(false);
    }
  };

  return (
    <Container className="py-8 max-w-4xl">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
          <IoSettingsOutline className="text-2xl text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Settings
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your account settings and preferences
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Change Password */}
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Change Password
          </h2>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <Input
              label="Current Password"
              type="password"
              value={passwordData.currentPassword}
              onChange={(e) =>
                setPasswordData({ ...passwordData, currentPassword: e.target.value })
              }
              required
            />
            <Input
              label="New Password"
              type="password"
              value={passwordData.newPassword}
              onChange={(e) =>
                setPasswordData({ ...passwordData, newPassword: e.target.value })
              }
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={passwordData.confirmPassword}
              onChange={(e) =>
                setPasswordData({ ...passwordData, confirmPassword: e.target.value })
              }
              required
            />
            <Button type="submit" isLoading={loading}>
              Update Password
            </Button>
          </form>
        </Card>

        {/* Appearance */}
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Appearance
          </h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900 dark:text-white">Dark Mode</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Use dark theme across the platform
              </p>
            </div>
            <Button variant="outline" onClick={toggleTheme}>
              {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
            </Button>
          </div>
        </Card>

        {/* Notifications */}
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Notifications
          </h2>
          <div className="space-y-4">
            <Checkbox
              label="Email Notifications"
              checked={notificationSettings.emailNotifications}
              onChange={() => handleNotificationChange('emailNotifications')}
            />
            <Checkbox
              label="Push Notifications"
              checked={notificationSettings.pushNotifications}
              onChange={() => handleNotificationChange('pushNotifications')}
            />
            <Checkbox
              label="Note Comments"
              checked={notificationSettings.noteComments}
              onChange={() => handleNotificationChange('noteComments')}
            />
            <Checkbox
              label="Post Likes"
              checked={notificationSettings.postLikes}
              onChange={() => handleNotificationChange('postLikes')}
            />
            <Checkbox
              label="New Followers"
              checked={notificationSettings.newFollowers}
              onChange={() => handleNotificationChange('newFollowers')}
            />
            <Checkbox
              label="Study Group Messages"
              checked={notificationSettings.studyGroupMessages}
              onChange={() => handleNotificationChange('studyGroupMessages')}
            />
            <Checkbox
              label="Marketplace Messages"
              checked={notificationSettings.marketplaceMessages}
              onChange={() => handleNotificationChange('marketplaceMessages')}
            />
            <Checkbox
              label="Weekly Digest"
              checked={notificationSettings.weeklyDigest}
              onChange={() => handleNotificationChange('weeklyDigest')}
            />
            <Button onClick={saveNotificationSettings} isLoading={loading}>
              Save Notification Settings
            </Button>
          </div>
        </Card>

        {/* Privacy */}
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Privacy
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Profile Visibility
              </label>
              <select
                value={privacySettings.profileVisibility}
                onChange={(e) =>
                  setPrivacySettings({ ...privacySettings, profileVisibility: e.target.value })
                }
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                <option value="public">Public</option>
                <option value="college">College Only</option>
                <option value="private">Private</option>
              </select>
            </div>
            <Checkbox
              label="Show Email on Profile"
              checked={privacySettings.showEmail}
              onChange={() =>
                setPrivacySettings({ ...privacySettings, showEmail: !privacySettings.showEmail })
              }
            />
            <Checkbox
              label="Show Activity"
              checked={privacySettings.showActivity}
              onChange={() =>
                setPrivacySettings({
                  ...privacySettings,
                  showActivity: !privacySettings.showActivity
                })
              }
            />
            <Button onClick={savePrivacySettings} isLoading={loading}>
              Save Privacy Settings
            </Button>
          </div>
        </Card>

        {/* Danger Zone */}
        <Card className="border-red-300 dark:border-red-700">
          <h2 className="text-xl font-semibold text-red-600 dark:text-red-400 mb-4">
            Danger Zone
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Once you delete your account, there is no going back. Please be certain.
          </p>
          <Button
            variant="danger"
            onClick={() => setDeleteModalOpen(true)}
            icon={IoTrashOutline}
          >
            Delete Account
          </Button>
        </Card>
      </div>

      {/* Delete Account Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Account"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Are you sure you want to delete your account? This action cannot be undone.
          </p>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteAccount} isLoading={loading}>
              Delete Account
            </Button>
          </div>
        </div>
      </Modal>
    </Container>
  );
};

export default Settings;
