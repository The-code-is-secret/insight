/**
 * useNotifications Hook
 * Access notifications context
 */

import { useContext, useEffect } from 'react';
import { NotificationContext } from '@context/NotificationContext';
import { useWebSocket, useSocketEvent } from './useWebSocket';
import { SOCKET_EVENTS } from '@utils/constants';

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  const { subscribeToNotifications } = useWebSocket();
  
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }

  // Subscribe to real-time notifications
  useEffect(() => {
    subscribeToNotifications();
  }, [subscribeToNotifications]);

  // Listen for new notifications
  useSocketEvent(SOCKET_EVENTS.NOTIFICATION_NEW, (notification) => {
    context.addNotification(notification);
  });

  return context;
};

export default useNotifications;
