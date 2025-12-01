/**
 * Socket Context
 */

import { createContext, useState, useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import { SOCKET_URL, SOCKET_EVENTS, STORAGE_KEYS } from '@utils/constants';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const socketRef = useRef(null);

  // Initialize socket connection
  useEffect(() => {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    
    if (!token) {
      return;
    }

    // Create socket connection
    const newSocket = io(SOCKET_URL, {
      auth: {
        token
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    // Connection handlers
    newSocket.on('connect', () => {
      console.log('Socket connected');
      setConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected');
      setConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setConnected(false);
    });

    // Cleanup on unmount
    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, []);

  // Join room
  const joinRoom = useCallback((roomId) => {
    if (socket && connected) {
      socket.emit(SOCKET_EVENTS.CHAT_JOIN, { roomId });
    }
  }, [socket, connected]);

  // Leave room
  const leaveRoom = useCallback((roomId) => {
    if (socket && connected) {
      socket.emit(SOCKET_EVENTS.CHAT_LEAVE, { roomId });
    }
  }, [socket, connected]);

  // Send message
  const sendMessage = useCallback((roomId, message, type = 'text') => {
    if (socket && connected) {
      socket.emit(SOCKET_EVENTS.CHAT_MESSAGE, { roomId, message, type });
    }
  }, [socket, connected]);

  // Send typing indicator
  const sendTyping = useCallback((roomId, isTyping) => {
    if (socket && connected) {
      socket.emit(SOCKET_EVENTS.CHAT_TYPING, { roomId, isTyping });
    }
  }, [socket, connected]);

  // Subscribe to notifications
  const subscribeToNotifications = useCallback(() => {
    if (socket && connected) {
      socket.emit(SOCKET_EVENTS.NOTIFICATIONS_SUBSCRIBE);
    }
  }, [socket, connected]);

  // Update user status
  const updateStatus = useCallback((status, customMessage = '') => {
    if (socket && connected) {
      socket.emit(SOCKET_EVENTS.PRESENCE_STATUS, { status, customMessage });
    }
  }, [socket, connected]);

  // Listen to event
  const on = useCallback((event, handler) => {
    if (socket) {
      socket.on(event, handler);
      
      // Return cleanup function
      return () => {
        socket.off(event, handler);
      };
    }
  }, [socket]);

  // Remove listener
  const off = useCallback((event, handler) => {
    if (socket) {
      socket.off(event, handler);
    }
  }, [socket]);

  // Emit event
  const emit = useCallback((event, data) => {
    if (socket && connected) {
      socket.emit(event, data);
    }
  }, [socket, connected]);

  const value = {
    socket,
    connected,
    onlineUsers,
    joinRoom,
    leaveRoom,
    sendMessage,
    sendTyping,
    subscribeToNotifications,
    updateStatus,
    on,
    off,
    emit
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
