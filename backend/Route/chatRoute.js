import express from 'express';
import { verifyToken } from '../Utils/veriyUser.js';
import { requireRole } from '../Middleware/rbacMiddleware.js';
import { emitSecurityAudit } from '../Utils/auditQueue.js';
import {
    heartbeat,
    getOrCreateThread,
    getConversations,
    deleteConversation,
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

// User chat routes (strictly authenticated via verifyToken)
router.post('/heartbeat', verifyToken, heartbeat);
router.get('/thread', verifyToken, getOrCreateThread);
router.get('/conversations', verifyToken, getConversations);
router.delete('/conversations/:conversationId', verifyToken, deleteConversation);
router.patch(
    '/conversations/:conversationId/auto-delete',
    verifyToken,
    setConversationAutoDelete
);

// Deprecate unstructured chat message creation in favor of Structured Civic Ticketing (/api/tickets)
router.post('/send', verifyToken, (req, res) => {
    emitSecurityAudit({
        eventType: 'CHAT_DEPRECATED_ATTEMPT',
        severity: 'INFO',
        actorId: req.user?.id || null,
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
router.post('/mark-read', verifyToken, markAsRead);
router.post('/mark-unread', verifyToken, markAsUnread);

router.patch('/messages/:messageId', verifyToken, editMessage);
router.delete('/messages/:messageId', verifyToken, deleteMessage);
router.patch('/messages/:messageId/pin', verifyToken, togglePinMessage);
router.post('/messages/:messageId/star', verifyToken, toggleStarMessage);
router.post('/messages/forward', verifyToken, forwardMessage);
router.post('/reports', verifyToken, reportChatItem);

// Super Admin chat management routes
router.get('/admin/overview', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), getAdminChatOverview);
router.get('/admin/conversations', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), getAdminConversations);
router.get(
    '/admin/conversations/:conversationId/messages',
    verifyToken,
    requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }),
    getAdminConversationMessages
);
router.delete('/admin/messages/:messageId', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), adminDeleteMessage);
router.delete(
    '/admin/conversations/:conversationId',
    verifyToken,
    requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }),
    adminDeleteConversation
);
router.patch('/admin/users/:userId/block-chat', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), adminSetUserChatBlock);
router.get('/admin/reports', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), getAdminChatReports);
router.patch('/admin/reports/:reportId', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), adminResolveChatReport);
router.get('/admin/audit-logs', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), getAdminChatAuditLogs);
router.get('/stats', verifyToken, requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN'], { enforceSectorMatch: false }), getChatStats);

export default router;