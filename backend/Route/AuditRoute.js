import express from 'express';
import SecurityAuditLog from '../Model/SecurityAuditLog.js';
import auditQueue from '../Utils/auditQueue.js';
import { rotateOldAuditLogs, listColdStorageArchives } from '../Utils/auditRotation.js';
import { verifyToken } from '../Utils/veriyUser.js';
import { requireRole } from '../Middleware/rbacMiddleware.js';

const AuditRouter = express.Router();

AuditRouter.get('/logs', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), async (req, res, next) => {
    try {
        const limit = Math.min(Math.max(1, Number(req.query.limit) || 100), 500);
        const query = {};
        if (typeof req.query.eventType === 'string' && req.query.eventType.trim() && req.query.eventType !== 'ALL') {
            query.eventType = req.query.eventType.trim();
        }
        if (typeof req.query.severity === 'string' && req.query.severity.trim() && req.query.severity !== 'ALL') {
            query.severity = req.query.severity.trim();
        }

        const logs = await SecurityAuditLog.find(query)
            .sort({ createdAt: -1 })
            .limit(limit);

        return res.status(200).json({
            success: true,
            count: logs.length,
            queueStats: auditQueue.getStats(),
            logs,
        });
    } catch (err) {
        return next(err);
    }
});

AuditRouter.get('/stats', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), async (req, res, next) => {
    try {
        const total = await SecurityAuditLog.countDocuments();
        const critical = await SecurityAuditLog.countDocuments({ severity: 'CRITICAL' });
        const high = await SecurityAuditLog.countDocuments({ severity: 'HIGH' });
        return res.status(200).json({
            success: true,
            total,
            critical,
            high,
            queueStats: auditQueue.getStats(),
            archives: listColdStorageArchives(),
        });
    } catch (err) {
        return next(err);
    }
});

AuditRouter.post('/rotate', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), async (req, res, next) => {
    try {
        const cutoffDays = Number(req.body?.cutoffDays) || 30;
        const result = await rotateOldAuditLogs(cutoffDays);
        return res.status(200).json({
            success: true,
            ...result,
            archives: listColdStorageArchives(),
        });
    } catch (err) {
        return next(err);
    }
});

// Forensic Compliance: Block all PUT/PATCH/DELETE mutations on audit records
AuditRouter.use((req, res, next) => {
    if (['PUT', 'PATCH', 'DELETE'].includes(req.method)) {
        return res.status(405).json({
            success: false,
            error: 'FORENSIC_IMMUTABILITY_VIOLATION',
            message: 'Audit logs are strictly immutable. Update and delete operations are prohibited.',
        });
    }
    return next();
});

export default AuditRouter;
