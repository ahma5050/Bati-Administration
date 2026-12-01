import jwt from 'jsonwebtoken';
import { ErrorHandller } from './Error.js';
import { emitSecurityAudit } from './auditQueue.js';

export const verifyToken = (req, res, next) => {
    // 1. Extract token from cookies
    const token = req.cookies.FMStoken;

    // 2. Check if token exists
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

    // 3. Verify token using JWT secret
    jwt.verify(token, process.env.secretkey, (err, user) => {
        if (err) {
            emitSecurityAudit({
                eventType: 'AUTH_FAILURE',
                severity: 'HIGH',
                targetResource: req.originalUrl || req.url,
                ipAddress: req.ip,
                message: `Forbidden: Invalid or expired JWT (${err.message}).`,
            });
            return next(ErrorHandller(403, 'Forbidden: Invalid or expired token'));
        }

        // 4. Attach decoded user payload (id, role, sectorID, etc.) to the request object
        req.user = user;
        next();
    });
};