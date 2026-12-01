import { emitSecurityAudit } from '../Utils/auditQueue.js';

/**
 * Normalize role names across legacy ('user', 'admin', 'superadmin')
 * and enterprise spec ('CITIZEN', 'SECTOR_ADMIN', 'SUPER_ADMIN') conventions.
 */
export function normalizeRole(role) {
    const raw = String(role || '').trim().toUpperCase();
    if (raw === 'SUPER_ADMIN' || raw === 'SUPERADMIN') return 'SUPER_ADMIN';
    if (raw === 'SECTOR_ADMIN' || raw === 'ADMIN') return 'SECTOR_ADMIN';
    if (raw === 'CITIZEN' || raw === 'USER') return 'CITIZEN';
    return '';
}

/**
 * Role-Based Access Control (RBAC) & Departmental Isolation Middleware.
 *
 * Restricts CUD operations based on user authorization tiers and validates
 * that User.sectorID / User.sector matches the target resource's sectorID / sector
 * for Sector Admins, while Super Admins retain global override.
 *
 * @param {string[]} allowedRoles - Permitted roles (e.g. ['SECTOR_ADMIN', 'SUPER_ADMIN'])
 * @param {Object} [options]
 * @param {boolean} [options.enforceSectorMatch=true] - Enforce sector boundary for SECTOR_ADMIN
 * @param {Function} [options.resolveResourceSector] - Optional async/sync resolver (req) => { sectorID, sector }
 */
export const requireRole = (allowedRoles = [], options = {}) => {
    const { enforceSectorMatch = true, resolveResourceSector = null } = options;
    const normalizedAllowed = allowedRoles.map(normalizeRole).filter(Boolean);

    return async (req, res, next) => {
        try {
            const rawRole = req.user?.role || req.headers?.['x-user-role'];
            const userRole = normalizeRole(rawRole);
            const userId = req.user?.id || req.user?._id || req.headers?.['x-user-id'] || null;
            const userSectorID = req.user?.sectorID || req.headers?.['x-user-sector-id'] || null;
            const userSectorName = req.user?.sector || req.headers?.['x-user-sector'] || '';

            if (!userRole || !normalizedAllowed.includes(userRole)) {
                emitSecurityAudit({
                    eventType: 'RBAC_DENIED',
                    severity: 'HIGH',
                    actorId: userId,
                    actorRole: userRole || 'anonymous',
                    actorSector: userSectorName || userSectorID,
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

            // Secondary check for Sector Admins preventing cross-department CUD operations
            if (enforceSectorMatch && userRole === 'SECTOR_ADMIN') {
                let targetSectorID = req.body?.sectorID || req.body?.targetSectorID || null;
                let targetSectorName = req.body?.sector || req.body?.sectorName || '';

                if (typeof resolveResourceSector === 'function') {
                    const resolved = await resolveResourceSector(req);
                    if (resolved) {
                        targetSectorID = resolved.sectorID || targetSectorID;
                        targetSectorName = resolved.sector || resolved.sectorName || targetSectorName;
                    }
                }

                const sectorIdMismatch =
                    targetSectorID &&
                    userSectorID &&
                    String(targetSectorID) !== String(userSectorID);

                const sectorNameMismatch =
                    targetSectorName &&
                    userSectorName &&
                    String(targetSectorName).trim().toLowerCase() !==
                        String(userSectorName).trim().toLowerCase();

                if (sectorIdMismatch || sectorNameMismatch) {
                    emitSecurityAudit({
                        eventType: 'PERMISSION_ESCALATION',
                        severity: 'CRITICAL',
                        actorId: userId,
                        actorRole: userRole,
                        actorSector: userSectorName || userSectorID,
                        targetResource: req.originalUrl || req.url,
                        ipAddress: req.ip,
                        message: `Cross-department operation blocked: admin sector (${userSectorName || userSectorID}) attempted to modify (${targetSectorName || targetSectorID}).`,
                        metadata: {
                            userSectorID,
                            userSectorName,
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
