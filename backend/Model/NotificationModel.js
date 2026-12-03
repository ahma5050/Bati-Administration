import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
    {
        recipientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'UserModel',
            required: true,
            index: true,
        },
        sectorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Sector',
            default: null,
        },
        type: {
            type: String,
            enum: [
                'TICKET_STATUS',
                'STAFF_PERMISSIONS',
                'POST_REPOST',
                'POST_COMMENT',
                'SYSTEM_ALERT',
            ],
            required: true,
            index: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        message: {
            type: String,
            required: true,
            trim: true,
        },
        referenceId: {
            type: String,
            default: '',
        },
        referenceUrl: {
            type: String,
            default: '',
        },
        actorName: {
            type: String,
            default: '',
        },
        isRead: {
            type: Boolean,
            default: false,
            index: true,
        },
    },
    { timestamps: true }
);

notificationSchema.index({ recipientId: 1, isRead: 1, createdAt: -1 });

const NotificationModel =
    mongoose.models.Notification || mongoose.model('Notification', notificationSchema);

export default NotificationModel;
