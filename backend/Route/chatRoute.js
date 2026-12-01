import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { verifyToken } from '../Utils/veriyUser.js';
import { emitSecurityAudit } from '../Utils/auditQueue.js';
import {
    heartbeat,
    getOrCreateThread,
    getConversations,
    deleteConversation,
    sendMessage,
    setConversationAutoDelete,
    markAsRead,
    markAsUnread,
    editMessage,
    deleteMessage,
    togglePinMessage,
    toggleStarMessage,
    forwardMessage,
    reportChatItem,
    getAdminChatOverview,
    getAdminConversations,
    getAdminConversationMessages,
    adminDeleteMessage,
    adminDeleteConversation,
    adminSetUserChatBlock,
    getAdminChatReports,
    adminResolveChatReport,
    getAdminChatAuditLogs,
    getChatStats
} from '../Controller/chatController.js';

const router = express.Router();

const uploadDir = path.join(process.cwd(), 'uploads', 'messages');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname || '').toLowerCase();
        const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        cb(null, safeName);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 25 * 1024 * 1024 }
});

// User chat routes
router.post('/heartbeat', heartbeat);
router.get('/thread', getOrCreateThread);
router.get('/conversations', getConversations);
router.delete('/conversations/:conversationId', deleteConversation);
router.patch(
    '/conversations/:conversationId/auto-delete',
    setConversationAutoDelete
);

// Deprecate unstructured chat message creation in favor of Structured Civic Ticketing (/api/tickets)
router.post('/send', (req, res) => {
    emitSecurityAudit({
        eventType: 'CHAT_DEPRECATED_ATTEMPT',
        severity: 'INFO',
        actorId: req.body?.senderId || null,
        targetResource: '/baseApi/ChatRouter/send',
        ipAddress: req.ip,
        message: 'Unstructured chat send blocked: redirected to /api/tickets.',
    });
    return res.status(410).json({
        success: false,
        deprecated: true,
        message: 'Unstructured chat has been deprecated. Please submit a structured civic ticket via /api/tickets.',
        redirectTo: '/tickets',
    });
});
router.post('/mark-read', markAsRead);
router.post('/mark-unread', markAsUnread);

router.patch('/messages/:messageId', editMessage);
router.delete('/messages/:messageId', deleteMessage);
router.patch('/messages/:messageId/pin', togglePinMessage);
router.post('/messages/:messageId/star', toggleStarMessage);
router.post('/messages/forward', forwardMessage);
router.post('/reports', reportChatItem);

// Super Admin chat management routes
router.get('/admin/overview', verifyToken, getAdminChatOverview);
router.get('/admin/conversations', verifyToken, getAdminConversations);
router.get(
    '/admin/conversations/:conversationId/messages',
    verifyToken,
    getAdminConversationMessages
);
router.delete('/admin/messages/:messageId', verifyToken, adminDeleteMessage);
router.delete(
    '/admin/conversations/:conversationId',
    verifyToken,
    adminDeleteConversation
);
router.patch('/admin/users/:userId/block-chat', verifyToken, adminSetUserChatBlock);
router.get('/admin/reports', verifyToken, getAdminChatReports);
router.patch('/admin/reports/:reportId', verifyToken, adminResolveChatReport);
router.get('/admin/audit-logs', verifyToken, getAdminChatAuditLogs);
router.get('/stats', getChatStats);

export default router;