/**
 * useWebSocket Hook
 * Access WebSocket context
 */

import { useContext, useEffect } from 'react';
import { SocketContext } from '@context/SocketContext';

export const useWebSocket = () => {
  const context = useContext(SocketContext);
  
  if (!context) {
    throw new Error('useWebSocket must be used within a SocketProvider');
  }
  
  return context;
};

/**
 * useSocketEvent Hook
 * Listen to socket events with automatic cleanup
 */
export const useSocketEvent = (event, handler) => {
  const { socket, on, off } = useWebSocket();

  useEffect(() => {
    if (socket && handler) {
      on(event, handler);
      
      return () => {
        off(event, handler);
      };
    }
  }, [socket, event, handler, on, off]);
};

export default useWebSocket;
