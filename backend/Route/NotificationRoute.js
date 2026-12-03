import express from 'express';
import {
    getMyNotifications,
    markNotificationRead,
    markAllNotificationsRead,
} from '../Controller/NotificationController.js';
import { verifyToken } from '../Utils/veriyUser.js';

const NotificationRoute = express.Router();

NotificationRoute.use(verifyToken);

NotificationRoute.get('/', getMyNotifications);
NotificationRoute.patch('/read-all', markAllNotificationsRead);
NotificationRoute.patch('/:id/read', markNotificationRead);

export default NotificationRoute;
