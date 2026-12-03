import { emitSecurityAudit } from '../Utils/auditQueue.js';

/**
 * Normalize role names across legacy ('user', 'sector_staff', 'admin', 'superadmin')
 * and enterprise spec ('CITIZEN', 'SECTOR_STAFF', 'SECTOR_ADMIN', 'SUPER_ADMIN') conventions.
 */
export function normalizeRole(role) {
    const raw = String(role || '').trim().toUpperCase();
    if (raw === 'SUPER_ADMIN' || raw === 'SUPERADMIN') return 'SUPER_ADMIN';
    if (raw === 'SECTOR_ADMIN' || raw === 'ADMIN') return 'SECTOR_ADMIN';
    if (raw === 'SECTOR_STAFF') return 'SECTOR_STAFF';
    if (raw === 'CITIZEN' || raw === 'USER') return 'CITIZEN';
    return '';
}

/**
 * Role-Based Access Control (RBAC) & Departmental Isolation Middleware.
 *
 * Restricts operations based on user authorization tiers, optional granular
 * sector_staff permissions (canPublishPosts, canManageTickets, canRepost), and validates
 * that User.sectorId / User.sectorID / User.sector matches the target resource's sector.
 *
 * @param {string[]} allowedRoles - Permitted roles (e.g. ['SECTOR_ADMIN', 'SUPER_ADMIN'])
 * @param {Object} [options]
 * @param {boolean} [options.enforceSectorMatch=true] - Enforce sector boundary for SECTOR_ADMIN & SECTOR_STAFF
 * @param {string|null} [options.requiredPermission=null] - Required toggle key when role === 'SECTOR_STAFF'
 * @param {Function} [options.resolveResourceSector] - Optional async/sync resolver (req) => { sectorId, sectorID, sector }
 */
export const requireRole = (allowedRoles = [], options = {}) => {
    const {
        enforceSectorMatch = true,
        requiredPermission = null,
        resolveResourceSector = null,
    } = options;
    const normalizedAllowed = allowedRoles.map(normalizeRole).filter(Boolean);

    return async (req, res, next) => {
        try {
            const rawRole = req.user?.role || req.headers?.['x-user-role'];
            const userRole = normalizeRole(rawRole);
            const userId = req.user?.id || req.user?._id || req.headers?.['x-user-id'] || null;
            const userSectorId = req.user?.sectorId || null;
            const userSectorID = req.user?.sectorID || req.headers?.['x-user-sector-id'] || null;
            const userSectorName = req.user?.sector || req.headers?.['x-user-sector'] || '';

            if (!userRole || !normalizedAllowed.includes(userRole)) {
                emitSecurityAudit({
                    eventType: 'RBAC_DENIED',
                    severity: 'HIGH',
                    actorId: userId,
                    actorRole: userRole || 'anonymous',
                    actorSector: userSectorName || userSectorID || userSectorId,
                    targetResource: req.originalUrl || req.url,
                    ipAddress: req.ip,
                    message: `Access denied: role "${rawRole || 'none'}" is not in [${normalizedAllowed.join(', ')}].`,
                });

                return res.status(403).json({
                    success: false,
                    error: 'Access denied: Insufficient permissions.',
                    message: 'Access denied: Insufficient permissions.',
                });
            }

            // Super Admin retains global override across all sectors
            if (userRole === 'SUPER_ADMIN') {
                return next();
            }

            // Enforce active account & explicit permission toggles for internal Sector Staff
            if (userRole === 'SECTOR_STAFF') {
                if (req.user?.isActive === false || req.user?.status === 'rejected') {
                    return res.status(403).json({
                        success: false,
                        error: 'Worker account suspended or inactive.',
                        message: 'Worker account suspended or inactive.',
                    });
                }

                if (requiredPermission && req.user?.permissions?.[requiredPermission] !== true) {
                    emitSecurityAudit({
                        eventType: 'RBAC_DENIED',
                        severity: 'WARN',
                        actorId: userId,
                        actorRole: userRole,
                        actorSector: userSectorName || userSectorID || userSectorId,
                        targetResource: req.originalUrl || req.url,
                        ipAddress: req.ip,
                        message: `Sector staff denied: missing "${requiredPermission}" permission.`,
                        metadata: {
                            workerId: userId,
                            workerName: req.user?.userName || '',
                            parentSectorId: userSectorId || userSectorID,
                            requiredPermission,
                        },
                    });

                    return res.status(403).json({
                        success: false,
                        error: `Access denied: ${requiredPermission} delegation permission is disabled for your account.`,
                        message: `Access denied: ${requiredPermission} delegation permission is disabled for your account.`,
                    });
                }
            }

            // Departmental isolation check for Sector Admins & Sector Staff
            if (enforceSectorMatch && (userRole === 'SECTOR_ADMIN' || userRole === 'SECTOR_STAFF')) {
                let targetSectorId = req.body?.sectorId || null;
                let targetSectorID = req.body?.sectorID || req.body?.targetSectorID || null;
                let targetSectorName = req.body?.sector || req.body?.sectorName || '';

                if (typeof resolveResourceSector === 'function') {
                    const resolved = await resolveResourceSector(req);
                    if (resolved) {
                        targetSectorId = resolved.sectorId || targetSectorId;
                        targetSectorID = resolved.sectorID || targetSectorID;
                        targetSectorName = resolved.sector || resolved.sectorName || targetSectorName;
                    }
                }

                const sectorObjIdMismatch =
                    targetSectorId &&
                    userSectorId &&
                    String(targetSectorId) !== String(userSectorId);

                const sectorIdMismatch =
                    targetSectorID &&
                    userSectorID &&
                    String(targetSectorID) !== String(userSectorID);

                const sectorNameMismatch =
                    targetSectorName &&
                    userSectorName &&
                    String(targetSectorName).trim().toLowerCase() !==
                        String(userSectorName).trim().toLowerCase();

                if (sectorObjIdMismatch || sectorIdMismatch || sectorNameMismatch) {
                    emitSecurityAudit({
                        eventType: 'PERMISSION_ESCALATION',
                        severity: 'CRITICAL',
                        actorId: userId,
                        actorRole: userRole,
                        actorSector: userSectorName || userSectorID || userSectorId,
                        targetResource: req.originalUrl || req.url,
                        ipAddress: req.ip,
                        message: `Cross-department operation blocked: ${userRole} (${userSectorName || userSectorID || userSectorId}) attempted to modify (${targetSectorName || targetSectorID || targetSectorId}).`,
                        metadata: {
                            userSectorId,
                            userSectorID,
                            userSectorName,
                            targetSectorId,
                            targetSectorID,
                            targetSectorName,
                        },
                    });

                    return res.status(403).json({
                        success: false,
                        error: 'Operation restricted to assigned sector.',
                        message: 'Operation restricted to assigned sector.',
                    });
                }
            }

            return next();
        } catch (err) {
            return next(err);
        }
    };
};

export default requireRole;
