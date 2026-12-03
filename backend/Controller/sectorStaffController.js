import crypto from 'node:crypto';
import bcryptjs from 'bcryptjs';
import mongoose from 'mongoose';
import { UserModel } from '../Model/UserModel.js';
import SectorModel from '../Model/SectorModel.js';
import { emitSecurityAudit } from '../Utils/auditQueue.js';
import { signUserVerification } from '../Utils/cryptoVerification.js';
import { createNotification } from '../Utils/notify.js';

async function resolveCallerSector(req, optionalSectorKey = null) {
    const isSuperAdmin = req.user?.role === 'superadmin';
    if (isSuperAdmin && optionalSectorKey) {
        const filters = [{ sectorID: optionalSectorKey }, { name: optionalSectorKey }];
        if (mongoose.isValidObjectId(optionalSectorKey)) {
            filters.push({ _id: optionalSectorKey });
        }
        return SectorModel.findOne({ $or: filters });
    }

    const filters = [];
    if (req.user?.sectorId && mongoose.isValidObjectId(req.user.sectorId)) {
        filters.push({ _id: req.user.sectorId });
    }
    if (req.user?.sectorID) {
        filters.push({ sectorID: req.user.sectorID });
    }
    if (req.user?.sector) {
        const escaped = String(req.user.sector).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filters.push({ name: new RegExp(`^${escaped}$`, 'i') });
    }
    if (filters.length === 0) return null;
    return SectorModel.findOne({ $or: filters });
}

function buildSectorScopeFilter(sectorDoc, user) {
    const scope = [];
    if (sectorDoc?._id) scope.push({ sectorId: sectorDoc._id });
    if (sectorDoc?.sectorID) scope.push({ sectorID: sectorDoc.sectorID });
    if (sectorDoc?.name) scope.push({ sector: sectorDoc.name });
    if (scope.length === 0) {
        if (user?.sectorId) scope.push({ sectorId: user.sectorId });
        if (user?.sectorID) scope.push({ sectorID: user.sectorID });
        if (user?.sector) scope.push({ sector: user.sector });
    }
    return scope;
}

function belongsToSector(worker, sectorDoc, user) {
    if (user?.role === 'superadmin' && !sectorDoc) return true;
    const matchId =
        sectorDoc?._id &&
        worker.sectorId &&
        String(worker.sectorId) === String(sectorDoc._id);
    const matchUuid =
        (sectorDoc?.sectorID || user?.sectorID) &&
        worker.sectorID &&
        String(worker.sectorID) === String(sectorDoc?.sectorID || user?.sectorID);
    const matchName =
        (sectorDoc?.name || user?.sector) &&
        worker.sector &&
        String(worker.sector).trim().toLowerCase() ===
            String(sectorDoc?.name || user?.sector).trim().toLowerCase();
    return Boolean(matchId || matchUuid || matchName);
}

/**
 * GET /api/sector-staff
 * Lists internal sector_staff workers scoped to caller's department (or selected sector for Super Admin).
 */
export const listSectorStaff = async (req, res, next) => {
    try {
        const isSuperAdmin = req.user?.role === 'superadmin';
        const sectorKey = isSuperAdmin ? (req.query.sectorId || req.query.sector || null) : null;
        const sectorDoc = await resolveCallerSector(req, sectorKey);

        if (!isSuperAdmin && !sectorDoc && !req.user?.sector) {
            return res.status(403).json({
                success: false,
                message: 'Your administrator account is not linked to a municipal sector.',
            });
        }

        const query = { role: 'sector_staff' };
        if (!isSuperAdmin || sectorKey) {
            const scope = buildSectorScopeFilter(sectorDoc, req.user);
            if (scope.length > 0) {
                query.$or = scope;
            }
        }

        const workers = await UserModel.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            sector: sectorDoc
                ? { _id: sectorDoc._id, sectorID: sectorDoc.sectorID, name: sectorDoc.name, code: sectorDoc.code }
                : { name: req.user?.sector || '' },
            workers,
        });
    } catch (err) {
        return next(err);
    }
};

/**
 * POST /api/sector-staff
 * Registers a sector-locked internal worker (`role: 'sector_staff'`).
 * Sector Admins cannot override sectorId or create elevated admin/superadmin accounts.
 */
export const registerSectorStaff = async (req, res, next) => {
    try {
        const { userName, email, password, permissions = {} } = req.body;
        if (!userName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Full name, email, and password are required.',
            });
        }
        if (String(password).length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long.',
            });
        }

        const isSuperAdmin = req.user?.role === 'superadmin';
        const requestedSectorKey = isSuperAdmin ? (req.body.sectorId || req.body.sector || null) : null;
        const sectorDoc = await resolveCallerSector(req, requestedSectorKey);

        if (!sectorDoc) {
            return res.status(400).json({
                success: false,
                message: 'Unable to bind worker: valid parent municipal sector not found.',
            });
        }

        if (sectorDoc.status === 'inactive') {
            return res.status(400).json({
                success: false,
                message: 'Cannot register workers under a suspended municipal sector.',
            });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const existing = await UserModel.findOne({ email: normalizedEmail });
        if (existing) {
            let conflictMsg = 'An account with this email already exists. Please use a different email.';
            if (existing.role === 'sector_staff') {
                conflictMsg = belongsToSector(existing, sectorDoc, req.user)
                    ? `${existing.userName} (${normalizedEmail}) is already registered in ${sectorDoc.name}.`
                    : 'This email is already assigned to staff in another municipal sector.';
            } else if (existing.role === 'admin' || existing.role === 'superadmin') {
                conflictMsg = 'This email belongs to an administrator account. Use a separate work email for this worker.';
            } else if (existing.role === 'user') {
                conflictMsg = 'A citizen account already uses this email. Register the worker with a dedicated staff email.';
            }
            return res.status(409).json({
                success: false,
                message: conflictMsg,
            });
        }

        const salt = await bcryptjs.genSalt(10);
        const hashedPassword = await bcryptjs.hash(password, salt);
        const userID = crypto.randomUUID();
        const staffPermissions = {
            canPublishPosts: Boolean(permissions.canPublishPosts),
            canManageTickets: Boolean(permissions.canManageTickets),
            canRepost: Boolean(permissions.canRepost),
        };

        const verificationHash = signUserVerification({
            userID,
            name: String(userName).trim(),
            role: 'sector_staff',
            sectorID: sectorDoc.sectorID || null,
            isVerified: true,
        });

        // Hard lock role to 'sector_staff' and bind automatically to caller's sector
        const worker = await UserModel.create({
            userID,
            userName: String(userName).trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: 'sector_staff',
            accountClass: 'MUNICIPAL_PERSONNEL',
            sector: sectorDoc.name,
            sectorID: sectorDoc.sectorID,
            sectorId: sectorDoc._id,
            createdBy: mongoose.isValidObjectId(req.user?.id) ? req.user.id : null,
            isActive: true,
            status: 'approved',
            tokenVersion: 0,
            permissions: staffPermissions,
            isVerified: true,
            verificationHash,
            termsAccepted: true,
        });

        emitSecurityAudit({
            eventType: 'SECTOR_STAFF_CREATED',
            severity: 'INFO',
            actorId: req.user?.id,
            actorRole: req.user?.role,
            actorSector: sectorDoc.name,
            targetResource: '/api/sector-staff',
            targetId: worker.userID,
            ipAddress: req.ip,
            message: `Registered sector worker ${worker.email} locked to ${sectorDoc.name}.`,
            metadata: {
                workerId: String(worker._id),
                workerName: worker.userName,
                parentSectorId: String(sectorDoc._id),
                parentSectorName: sectorDoc.name,
                permissions: staffPermissions,
            },
        });

        void createNotification({
            recipientId: worker._id,
            sectorId: sectorDoc._id,
            type: 'STAFF_PERMISSIONS',
            title: 'Department Staff Access Granted',
            message: `You were registered as Staff for ${sectorDoc.name} by ${req.user?.userName || 'Sector Admin'}.`,
            referenceId: String(worker._id),
            referenceUrl: '/Dashboard?tab=dash',
            actorName: req.user?.userName || 'Sector Admin',
        });

        const { password: _, ...safeWorker } = worker._doc;
        return res.status(201).json({
            success: true,
            message: `Worker registered under ${sectorDoc.name}.`,
            worker: safeWorker,
        });
    } catch (err) {
        return next(err);
    }
};

/**
 * PATCH /api/sector-staff/:id/permissions
 * Updates granular operational permissions and/or active status for a sector worker.
 */
export const updateWorkerPermissions = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid worker ID.' });
        }

        const worker = await UserModel.findById(id);
        if (!worker || worker.role !== 'sector_staff') {
            return res.status(404).json({ success: false, message: 'Sector worker not found.' });
        }

        const sectorDoc = await resolveCallerSector(req);
        if (req.user?.role !== 'superadmin' && !belongsToSector(worker, sectorDoc, req.user)) {
            emitSecurityAudit({
                eventType: 'PERMISSION_ESCALATION',
                severity: 'CRITICAL',
                actorId: req.user?.id,
                actorRole: req.user?.role,
                actorSector: req.user?.sector,
                targetResource: `/api/sector-staff/${id}/permissions`,
                targetId: id,
                ipAddress: req.ip,
                message: `Cross-sector worker mutation blocked on ${worker.email} (${worker.sector}).`,
            });
            return res.status(403).json({
                success: false,
                message: 'Operation restricted to workers in your own sector.',
            });
        }

        const incomingPerms = req.body.permissions || req.body;
        const nextPermissions = {
            canPublishPosts:
                incomingPerms.canPublishPosts !== undefined
                    ? Boolean(incomingPerms.canPublishPosts)
                    : Boolean(worker.permissions?.canPublishPosts),
            canManageTickets:
                incomingPerms.canManageTickets !== undefined
                    ? Boolean(incomingPerms.canManageTickets)
                    : Boolean(worker.permissions?.canManageTickets),
            canRepost:
                incomingPerms.canRepost !== undefined
                    ? Boolean(incomingPerms.canRepost)
                    : Boolean(worker.permissions?.canRepost),
        };

        worker.permissions = nextPermissions;

        if (typeof req.body.isActive === 'boolean') {
            worker.isActive = req.body.isActive;
            worker.status = req.body.isActive ? 'approved' : 'rejected';
            if (!req.body.isActive) {
                worker.tokenVersion = (worker.tokenVersion || 0) + 1;
            }
        }

        await worker.save();

        emitSecurityAudit({
            eventType: worker.isActive ? 'SECTOR_STAFF_UPDATED' : 'SECTOR_STAFF_SUSPENDED',
            severity: worker.isActive ? 'INFO' : 'WARN',
            actorId: req.user?.id,
            actorRole: req.user?.role,
            actorSector: worker.sector,
            targetResource: `/api/sector-staff/${id}/permissions`,
            targetId: worker.userID || String(worker._id),
            ipAddress: req.ip,
            message: `Updated permissions/status for worker ${worker.email} in ${worker.sector}.`,
            metadata: {
                workerId: String(worker._id),
                workerName: worker.userName,
                parentSectorId: worker.sectorId ? String(worker.sectorId) : worker.sectorID,
                permissions: nextPermissions,
                isActive: worker.isActive,
            },
        });

        await createNotification({
            recipientId: worker._id,
            sectorId: worker.sectorId,
            type: 'STAFF_PERMISSIONS',
            title: 'Worker Permissions Updated',
            message: `${req.user?.userName || 'Your Sector Admin'} updated your operational permissions for ${worker.sector}.`,
            referenceId: String(worker._id),
            referenceUrl: '/Dashboard?tab=dash',
            actorName: req.user?.userName || 'Sector Admin',
        });

        const { password: _, ...safeWorker } = worker._doc;
        return res.status(200).json({
            success: true,
            message: 'Worker permissions updated successfully.',
            worker: safeWorker,
        });
    } catch (err) {
        return next(err);
    }
};

/**
 * PATCH /api/sector-staff/:id/status
 * Activates or suspends a sector worker, immediately incrementing tokenVersion to revoke active JWTs.
 */
export const toggleWorkerStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid worker ID.' });
        }

        const worker = await UserModel.findById(id);
        if (!worker || worker.role !== 'sector_staff') {
            return res.status(404).json({ success: false, message: 'Sector worker not found.' });
        }

        const sectorDoc = await resolveCallerSector(req);
        if (req.user?.role !== 'superadmin' && !belongsToSector(worker, sectorDoc, req.user)) {
            return res.status(403).json({
                success: false,
                message: 'Operation restricted to workers in your own sector.',
            });
        }

        const nextActive =
            typeof req.body.isActive === 'boolean' ? req.body.isActive : !worker.isActive;

        worker.isActive = nextActive;
        worker.status = nextActive ? 'approved' : 'rejected';
        worker.tokenVersion = (worker.tokenVersion || 0) + 1;
        await worker.save();

        emitSecurityAudit({
            eventType: nextActive ? 'SECTOR_STAFF_UPDATED' : 'SECTOR_STAFF_SUSPENDED',
            severity: nextActive ? 'INFO' : 'WARN',
            actorId: req.user?.id,
            actorRole: req.user?.role,
            actorSector: worker.sector,
            targetResource: `/api/sector-staff/${id}/status`,
            targetId: worker.userID || String(worker._id),
            ipAddress: req.ip,
            message: `Worker ${worker.email} ${nextActive ? 'reactivated' : 'suspended (active sessions invalidated)'}.`,
            metadata: {
                workerId: String(worker._id),
                workerName: worker.userName,
                parentSectorId: worker.sectorId ? String(worker.sectorId) : worker.sectorID,
                isActive: nextActive,
            },
        });

        const { password: _, ...safeWorker } = worker._doc;
        return res.status(200).json({
            success: true,
            message: nextActive ? 'Worker reactivated.' : 'Worker suspended and sessions revoked.',
            worker: safeWorker,
        });
    } catch (err) {
        return next(err);
    }
};

/**
 * DELETE /api/sector-staff/:id
 */
export const deleteSectorStaff = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid worker ID.' });
        }

        const worker = await UserModel.findById(id);
        if (!worker || worker.role !== 'sector_staff') {
            return res.status(404).json({ success: false, message: 'Sector worker not found.' });
        }

        const sectorDoc = await resolveCallerSector(req);
        if (req.user?.role !== 'superadmin' && !belongsToSector(worker, sectorDoc, req.user)) {
            return res.status(403).json({
                success: false,
                message: 'Operation restricted to workers in your own sector.',
            });
        }

        await UserModel.findByIdAndDelete(id);

        emitSecurityAudit({
            eventType: 'SECTOR_STAFF_SUSPENDED',
            severity: 'WARN',
            actorId: req.user?.id,
            actorRole: req.user?.role,
            actorSector: worker.sector,
            targetResource: `/api/sector-staff/${id}`,
            targetId: worker.userID || id,
            ipAddress: req.ip,
            message: `Worker account ${worker.email} permanently removed from ${worker.sector}.`,
            metadata: {
                workerId: String(worker._id),
                workerName: worker.userName,
                parentSectorId: worker.sectorId ? String(worker.sectorId) : worker.sectorID,
            },
        });

        return res.status(200).json({
            success: true,
            message: 'Worker removed from department team.',
        });
    } catch (err) {
        return next(err);
    }
};
