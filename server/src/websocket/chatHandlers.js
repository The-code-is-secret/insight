/**
 * Chat Handlers
 * 
 * WebSocket handlers for real-time chat functionality.
 */

const ChatMessage = require('../models/mongodb/ChatMessage');

module.exports = (io, socket) => {
  /**
   * Join chat room
   */
  socket.on('chat:join', async (data) => {
    const { roomId } = data;
    
    socket.join(`chat:${roomId}`);
    console.log(`User ${socket.userId} joined chat room ${roomId}`);

    socket.emit('chat:joined', { roomId });
  });

  /**
   * Leave chat room
   */
  socket.on('chat:leave', async (data) => {
    const { roomId } = data;
    
    socket.leave(`chat:${roomId}`);
    console.log(`User ${socket.userId} left chat room ${roomId}`);

    socket.emit('chat:left', { roomId });
  });

  /**
   * Send message
   */
  socket.on('chat:message', async (data) => {
    try {
      const { roomId, message, type = 'text' } = data;

      // Save message to database
      const chatMessage = await ChatMessage.create({
        room_id: roomId,
        sender_id: socket.userId,
        message,
        message_type: type,
        timestamp: new Date()
      });

      // Emit to room
      io.to(`chat:${roomId}`).emit('chat:message', {
        id: chatMessage._id,
        roomId,
        senderId: socket.userId,
        senderName: socket.user.name,
        senderAvatar: socket.user.profile_picture,
        message,
        type,
        timestamp: chatMessage.timestamp
      });

    } catch (error) {
      console.error('Chat message error:', error);
      socket.emit('chat:error', { message: 'Failed to send message' });
    }
  });

  /**
   * Typing indicator
   */
  socket.on('chat:typing', (data) => {
    const { roomId, isTyping } = data;
    
    socket.to(`chat:${roomId}`).emit('chat:typing', {
      userId: socket.userId,
      userName: socket.user.name,
      isTyping
    });
  });

  /**
   * Mark messages as read
   */
  socket.on('chat:read', async (data) => {
    const { roomId, messageIds } = data;

    try {
      await ChatMessage.updateMany(
        { _id: { $in: messageIds }, room_id: roomId },
        { $addToSet: { read_by: socket.userId } }
      );

      io.to(`chat:${roomId}`).emit('chat:read', {
        messageIds,
        userId: socket.userId
      });

    } catch (error) {
      console.error('Mark as read error:', error);
    }
  });

  /**
   * Get chat history
   */
  socket.on('chat:history', async (data) => {
    try {
      const { roomId, limit = 50, before } = data;

      const query = { room_id: roomId };
      if (before) {
        query.timestamp = { $lt: new Date(before) };
      }

      const messages = await ChatMessage.find(query)
        .sort({ timestamp: -1 })
        .limit(limit)
        .lean();

      socket.emit('chat:history', {
        roomId,
        messages: messages.reverse()
      });

    } catch (error) {
      console.error('Chat history error:', error);
      socket.emit('chat:error', { message: 'Failed to load chat history' });
    }
  });
};
