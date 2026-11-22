import express from 'express';
import { verifyToken } from '../Utils/veriyUser.js';
import {
    setup2FA,
    verifyAndEnable2FA,
    getActiveSessions,
    revokeSession,
    updateNotifications
} from '../Controller/SecurityController.js';
import { updatePassword } from '../Controller/UserController.js';

const TokenRoute = express.Router();

TokenRoute.put('/notifications', verifyToken, updateNotifications);
TokenRoute.post('/setup-2fa', verifyToken, setup2FA);
TokenRoute.post('/verify-2fa', verifyToken, verifyAndEnable2FA);
TokenRoute.get('/sessions', verifyToken, getActiveSessions);
TokenRoute.delete('/session/:id', verifyToken, revokeSession);
TokenRoute.put('/update-password', verifyToken, updatePassword);

export default TokenRoute;