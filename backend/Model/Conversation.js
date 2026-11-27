import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema(
  {
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
      },
    ],
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      default: null,
    },
    defaultAutoDelete: {
      type: String,
      enum: ['off', '1h', '24h', '7d'],
      default: 'off',
    },
    lastMessage: {
      text: { type: String, default: '' },
      messageType: {
        type: String,
        enum: ['text', 'image', 'video', 'audio'],
        default: 'text',
      },
      senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
      },
      createdAt: { type: Date, default: Date.now },
    },
    lastMessageAt: {
      type: Date,
      default: null,
    },
    messageCount: {
      type: Number,
      default: 0,
    },
    unreadCounts: {
      type: Map,
      of: Number,
      default: () => new Map(),
    },
    deletedBy: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        deletedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

conversationSchema.index({ participants: 1, updatedAt: -1 });

export default mongoose.models.Conversation ||
  mongoose.model('Conversation', conversationSchema);