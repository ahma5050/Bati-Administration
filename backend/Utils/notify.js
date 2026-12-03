import NotificationModel from '../Model/NotificationModel.js';
import { UserModel } from '../Model/UserModel.js';

/**
 * Safely creates one or more notifications without failing the primary API call.
 */
export async function createNotification({
    recipientId,
    sectorId = null,
    type = 'SYSTEM_ALERT',
    title,
    message,
    referenceId = '',
    referenceUrl = '',
    actorName = '',
}) {
    try {
        if (!recipientId || !title || !message) return null;
        return await NotificationModel.create({
            recipientId,
            sectorId,
            type,
            title,
            message,
            referenceId: String(referenceId || ''),
            referenceUrl,
            actorName,
        });
    } catch (err) {
        console.warn('Notification dispatch warning:', err.message);
        return null;
    }
}

/**
 * Notify all active administrators of a specific sector (e.g., on post repost or comment).
 */
export async function notifySectorAdmins({
    sectorName,
    sectorId = null,
    excludeUserId = null,
    type = 'SYSTEM_ALERT',
    title,
    message,
    referenceId = '',
    referenceUrl = '',
    actorName = '',
}) {
    try {
        if (!sectorName && !sectorId) return;
        const filters = [];
        if (sectorId) filters.push({ sectorId });
        if (sectorName) filters.push({ sector: sectorName });

        const admins = await UserModel.find({
            role: 'admin',
            isActive: { $ne: false },
            $or: filters,
        }).select('_id');

        const tasks = admins
            .filter((admin) => !excludeUserId || String(admin._id) !== String(excludeUserId))
            .map((admin) =>
                createNotification({
                    recipientId: admin._id,
                    sectorId,
                    type,
                    title,
                    message,
                    referenceId,
                    referenceUrl,
                    actorName,
                })
            );

        await Promise.all(tasks);
    } catch (err) {
        console.warn('Sector admin notification warning:', err.message);
    }
}
