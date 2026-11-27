import mongoose from 'mongoose';

const chatAuditLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UserModel',
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: [
        'delete_message',
        'delete_conversation',
        'block_chat',
        'unblock_chat',
        'resolve_report',
        'dismiss_report',
      ],
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ['message', 'conversation', 'user', 'report'],
      required: true,
    },
    targetId: {
      type: String,
      required: true,
      index: true,
    },
    targetUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UserModel',
      default: null,
    },
    reason: {
      type: String,
      default: '',
      trim: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

chatAuditLogSchema.index({ createdAt: -1 });

export default mongoose.models.ChatAuditLog ||
  mongoose.model('ChatAuditLog', chatAuditLogSchema);