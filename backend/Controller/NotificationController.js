import mongoose from 'mongoose';
import NotificationModel from '../Model/NotificationModel.js';

/**
 * GET /api/notifications
 * Fetch current authenticated user's notifications + unread count.
 */
export const getMyNotifications = async (req, res, next) => {
    try {
        const userId = req.user?.id || req.user?._id;
        if (!userId || !mongoose.isValidObjectId(userId)) {
            return res.status(200).json({ success: true, notifications: [], unreadCount: 0 });
        }

        const limit = Math.min(Number(req.query.limit) || 25, 50);
        const [notifications, unreadCount] = await Promise.all([
            NotificationModel.find({ recipientId: userId })
                .sort({ createdAt: -1 })
                .limit(limit)
                .lean(),
            NotificationModel.countDocuments({ recipientId: userId, isRead: false }),
        ]);

        return res.status(200).json({
            success: true,
            notifications,
            unreadCount,
        });
    } catch (err) {
        return next(err);
    }
};

/**
 * PATCH /api/notifications/:id/read
 */
export const markNotificationRead = async (req, res, next) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid notification ID.' });
        }

        const notification = await NotificationModel.findOneAndUpdate(
            { _id: id, recipientId: userId },
            { $set: { isRead: true } },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ success: false, message: 'Notification not found.' });
        }

        return res.status(200).json({ success: true, notification });
    } catch (err) {
        return next(err);
    }
};

/**
 * PATCH /api/notifications/read-all
 */
export const markAllNotificationsRead = async (req, res, next) => {
    try {
        const userId = req.user?.id || req.user?._id;
        if (!userId || !mongoose.isValidObjectId(userId)) {
            return res.status(200).json({ success: true });
        }

        await NotificationModel.updateMany(
            { recipientId: userId, isRead: false },
            { $set: { isRead: true } }
        );

        return res.status(200).json({ success: true, message: 'All notifications marked as read.' });
    } catch (err) {
        return next(err);
    }
};
