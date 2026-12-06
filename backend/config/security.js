import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';

const normalizeOrigin = (origin = '') => String(origin || '').trim().replace(/\/$/, '');

export const getAllowedOrigins = () => {
    const configured = [
        process.env.CLIENT_URL,
        process.env.FRONTEND_URL,
        ...(process.env.CORS_ORIGINS || '').split(','),
        ...(process.env.NODE_ENV !== 'production'
            ? ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173', 'http://127.0.0.1:4173']
            : []),
    ]
        .map(normalizeOrigin)
        .filter(Boolean);

    return Array.from(new Set(configured));
};

export const isDevLocalOrigin = (origin) => {
    if (process.env.NODE_ENV === 'production') return false;
    return /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)(:\d+)?$/i.test(
        origin
    );
};

export const isOriginAllowed = (origin) => {
    if (!origin) return true;
    const normalized = normalizeOrigin(origin);
    return getAllowedOrigins().includes(normalized) || isDevLocalOrigin(normalized);
};

export const createCorsOptions = () => ({
    origin: (origin, callback) => {
        if (isOriginAllowed(origin)) {
            return callback(null, true);
        }
        return callback(new Error(`CORS origin denied: ${origin}`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
});

export const securityHelmet = helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
});

/**
 * Express 5 defines `req.query` as a read-only getter, so reassigning `req.query`
 * throws a TypeError. Sanitize body/params directly and sanitize query values in-place.
 */
export const sanitizeRequestPayloads = (req, res, next) => {
    if (req.body && typeof req.body === 'object') {
        mongoSanitize.sanitize(req.body);
    }
    if (req.params && typeof req.params === 'object') {
        mongoSanitize.sanitize(req.params);
    }
    if (req.query && typeof req.query === 'object') {
        mongoSanitize.sanitize(req.query);
    }
    next();
};

export const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many authentication attempts. Please wait 15 minutes and try again.',
    },
});

export const ticketAndRepostRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests. Please wait 15 minutes before submitting again.',
    },
});
