/**
 * Presence Handlers
 * 
 * WebSocket handlers for user presence/online status.
 */

const redis = require('../config/redis');

// Store online users in Redis with expiry
const PRESENCE_EXPIRY = 300; // 5 minutes

module.exports = (io, socket) => {
  /**
   * Set user online
   */
  const setUserOnline = async () => {
    try {
      await redis.setex(
        `presence:${socket.userId}`,
        PRESENCE_EXPIRY,
        JSON.stringify({
          userId: socket.userId,
          status: 'online',
          lastSeen: new Date().toISOString()
        })
      );

      // Broadcast to followers/friends
      socket.broadcast.emit('user:online', {
        userId: socket.userId
      });

    } catch (error) {
      console.error('Set user online error:', error);
    }
  };

  /**
   * Set user offline
   */
  const setUserOffline = async () => {
    try {
      await redis.del(`presence:${socket.userId}`);

      socket.broadcast.emit('user:offline', {
        userId: socket.userId,
        lastSeen: new Date().toISOString()
      });

    } catch (error) {
      console.error('Set user offline error:', error);
    }
  };

  /**
   * Heartbeat to keep presence alive
   */
  socket.on('presence:heartbeat', async () => {
    await setUserOnline();
  });

  /**
   * Update user status
   */
  socket.on('presence:status', async (data) => {
    try {
      const { status, customMessage } = data;

      await redis.setex(
        `presence:${socket.userId}`,
        PRESENCE_EXPIRY,
        JSON.stringify({
          userId: socket.userId,
          status,
          customMessage,
          lastSeen: new Date().toISOString()
        })
      );

      socket.broadcast.emit('user:status', {
        userId: socket.userId,
        status,
        customMessage
      });

    } catch (error) {
      console.error('Update user status error:', error);
    }
  });

  /**
   * Check user presence
   */
  socket.on('presence:check', async (data) => {
    try {
      const { userIds } = data;

      const presences = await Promise.all(
        userIds.map(async (userId) => {
          const presence = await redis.get(`presence:${userId}`);
          return presence ? JSON.parse(presence) : { userId, status: 'offline' };
        })
      );

      socket.emit('presence:status_list', { presences });

    } catch (error) {
      console.error('Check presence error:', error);
    }
  });

  /**
   * Get online users count
   */
  socket.on('presence:online_count', async () => {
    try {
      const keys = await redis.keys('presence:*');
      const count = keys.length;

      socket.emit('presence:online_count', { count });

    } catch (error) {
      console.error('Get online count error:', error);
    }
  });

  // Set user online on connection
  setUserOnline();

  // Heartbeat interval to keep presence alive
  const heartbeatInterval = setInterval(() => {
    setUserOnline();
  }, 60000); // Every minute

  // Cleanup on disconnect
  socket.on('disconnect', () => {
    clearInterval(heartbeatInterval);
    setUserOffline();
  });
};

/**
 * Check if user is online
 */
async function isUserOnline(userId) {
  try {
    const presence = await redis.get(`presence:${userId}`);
    return !!presence;
  } catch (error) {
    console.error('Check user online error:', error);
    return false;
  }
}

/**
 * Get online users
 */
async function getOnlineUsers() {
  try {
    const keys = await redis.keys('presence:*');
    const presences = await Promise.all(
      keys.map(async (key) => {
        const data = await redis.get(key);
        return data ? JSON.parse(data) : null;
      })
    );

    return presences.filter(p => p !== null);
  } catch (error) {
    console.error('Get online users error:', error);
    return [];
  }
}

module.exports.isUserOnline = isUserOnline;
module.exports.getOnlineUsers = getOnlineUsers;
