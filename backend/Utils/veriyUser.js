import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { ErrorHandller } from './Error.js';
import { emitSecurityAudit } from './auditQueue.js';
import { UserModel } from '../Model/UserModel.js';
import SectorModel from '../Model/SectorModel.js';

export const verifyToken = async (req, res, next) => {
    const token = req.cookies?.FMStoken;

    if (!token) {
        emitSecurityAudit({
            eventType: 'AUTH_FAILURE',
            severity: 'WARN',
            targetResource: req.originalUrl || req.url,
            ipAddress: req.ip,
            message: 'Unauthorized request: FMStoken cookie missing.',
        });
        return next(ErrorHandller(401, 'Unauthorized: Access token missing'));
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.secretkey);
    } catch (err) {
        emitSecurityAudit({
            eventType: 'AUTH_FAILURE',
            severity: 'HIGH',
            targetResource: req.originalUrl || req.url,
            ipAddress: req.ip,
            message: `Forbidden: Invalid or expired JWT (${err.message}).`,
        });
        return next(ErrorHandller(403, 'Forbidden: Invalid or expired token'));
    }

    // Immediate session/token invalidation cascade when DB is connected
    if (mongoose.connection.readyState === 1 && decoded?.id && mongoose.isValidObjectId(decoded.id)) {
        try {
            const dbUser = await UserModel.findById(decoded.id)
                .select(
                    'userID userName email role sector sectorID sectorId permissions isActive status tokenVersion profilepic isVerified'
                )
                .lean();

            if (!dbUser) {
                res.clearCookie('FMStoken');
                return next(ErrorHandller(401, 'Session invalid: Account no longer exists.'));
            }

            if (dbUser.isActive === false || dbUser.status === 'rejected') {
                res.clearCookie('FMStoken');
                emitSecurityAudit({
                    eventType: 'AUTH_FAILURE',
                    severity: 'HIGH',
                    actorId: dbUser._id,
                    actorRole: dbUser.role,
                    actorSector: dbUser.sector,
                    targetResource: req.originalUrl || req.url,
                    ipAddress: req.ip,
                    message: `Revoked session blocked for suspended user ${dbUser.email}.`,
                });
                return next(ErrorHandller(403, 'Account suspended or deactivated. Session terminated.'));
            }

            if (
                typeof decoded.tokenVersion === 'number' &&
                typeof dbUser.tokenVersion === 'number' &&
                decoded.tokenVersion !== dbUser.tokenVersion
            ) {
                res.clearCookie('FMStoken');
                return next(ErrorHandller(401, 'Session invalidated. Please sign in again.'));
            }

            // Sector Suspension Cascade: if department is inactive, block non-superadmin sector accounts
            if (dbUser.role !== 'superadmin' && (dbUser.sectorId || dbUser.sectorID || dbUser.sector)) {
                const sectorFilter = [];
                if (dbUser.sectorId) sectorFilter.push({ _id: dbUser.sectorId });
                if (dbUser.sectorID) sectorFilter.push({ sectorID: dbUser.sectorID });
                if (dbUser.sector) sectorFilter.push({ name: dbUser.sector });

                if (sectorFilter.length > 0) {
                    const sectorDoc = await SectorModel.findOne({ $or: sectorFilter })
                        .select('status name sectorID')
                        .lean();
                    if (sectorDoc && sectorDoc.status === 'inactive') {
                        res.clearCookie('FMStoken');
                        return next(
                            ErrorHandller(
                                403,
                                `Sector "${sectorDoc.name}" is currently suspended. Access disabled.`
                            )
                        );
                    }
                    if (sectorDoc && !dbUser.sectorId) {
                        dbUser.sectorId = sectorDoc._id;
                    }
                }
            }

            req.user = {
                ...decoded,
                id: String(dbUser._id),
                _id: String(dbUser._id),
                userID: dbUser.userID || String(dbUser._id),
                userName: dbUser.userName,
                email: dbUser.email,
                role: dbUser.role,
                sector: dbUser.sector || '',
                sectorID: dbUser.sectorID || null,
                sectorId: dbUser.sectorId ? String(dbUser.sectorId) : null,
                permissions: dbUser.permissions || {
                    canPublishPosts: false,
                    canManageTickets: false,
                    canRepost: false,
                },
                isActive: dbUser.isActive !== false,
                profilepic: dbUser.profilepic || '',
                isVerified: Boolean(dbUser.isVerified),
            };
            return next();
        } catch (dbErr) {
            return next(dbErr);
        }
    }

    req.user = decoded;
    return next();
};
