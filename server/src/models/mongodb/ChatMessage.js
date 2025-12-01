/**
 * Chat Message Model (MongoDB)
 * 
 * Mongoose model for real-time chat messages in study groups.
 */

const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: String, // group_id or conversation_id
      required: true,
      index: true
    },
    senderId: {
      type: String, // UUID from PostgreSQL
      required: true,
      index: true
    },
    senderName: {
      type: String,
      required: true
    },
    senderProfilePic: {
      type: String
    },
    messageType: {
      type: String,
      required: true,
      enum: ['text', 'image', 'file', 'link', 'system'],
      default: 'text'
    },
    content: {
      type: String,
      required: true,
      maxlength: 2000
    },
    attachments: [
      {
        url: String,
        type: String,
        size: Number,
        name: String
      }
    ],
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChatMessage'
    },
    isEdited: {
      type: Boolean,
      default: false
    },
    editedAt: {
      type: Date
    },
    isDeleted: {
      type: Boolean,
      default: false
    },
    readBy: [
      {
        type: String // UUID
      }
    ],
    metadata: {
      type: mongoose.Schema.Types.Mixed
    }
  },
  {
    timestamps: true,
    collection: 'chat_messages'
  }
);

// Indexes
chatMessageSchema.index({ conversationId: 1, createdAt: -1 });
chatMessageSchema.index({ senderId: 1, createdAt: -1 });

// TTL index to auto-delete messages older than 1 year
chatMessageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 31536000 });

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);

module.exports = ChatMessage;
