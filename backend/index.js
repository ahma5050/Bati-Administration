import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import fs from 'fs';
import { DBconnection } from './Lib/DB.js';
import UserRouter from './Route/UserRoute.js';
import cookieParser from 'cookie-parser';
import path from 'path';
import cors from 'cors'
import postrouter from './Route/PostRoute.js';
import SectorRoute from './Route/SectorRoute.js';
import chatRoute from './Route/chatRoute.js'
import TicketRouter from './Route/TicketRoute.js';
import AuditRouter from './Route/AuditRoute.js';
import MSRIRouter from './Route/MSRIroute.js';
import SectorStaffRoute from './Route/SectorStaffRoute.js';
import NotificationRoute from './Route/NotificationRoute.js';
import Post from './Model/PostModel.js';
import { startAuditRotationScheduler } from './Utils/auditRotation.js';

dotenv.config();
const PORT = process.env.PORT || 5000;

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const configuredOrigins = [
    process.env.FRONTEND_URL,
    ...(process.env.CORS_ORIGINS || '').split(','),
    'http://localhost:5173',
    'http://127.0.0.1:5173',
]
    .map((origin) => String(origin || '').trim().replace(/\/$/, ''))
    .filter(Boolean);

const isDevPrivateNetworkOrigin = (origin) => {
    if (process.env.NODE_ENV === 'production') return false;
    return /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)(:\d+)?$/i.test(
        origin
    );
};

const isOriginAllowed = (origin) => {
    if (!origin) return true;
    const normalized = origin.replace(/\/$/, '');
    return configuredOrigins.includes(normalized) || isDevPrivateNetworkOrigin(normalized);
};

// Lightweight security headers (zero external dependencies)
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
    next();
});

// Simple sliding-window in-memory rate limiter for auth endpoints
const authRateHits = new Map();
const authRateLimiter = (req, res, next) => {
    const now = Date.now();
    const windowMs = 15 * 60 * 1000;
    const maxAttempts = 40;
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const record = authRateHits.get(ip);
    if (!record || now > record.resetAt) {
        authRateHits.set(ip, { count: 1, resetAt: now + windowMs });
        return next();
    }
    if (record.count >= maxAttempts) {
        return res.status(429).json({
            success: false,
            message: 'Too many authentication attempts. Please wait a few minutes and try again.',
        });
    }
    record.count += 1;
    if (authRateHits.size > 2000) {
        for (const [k, v] of authRateHits.entries()) {
            if (now > v.resetAt) authRateHits.delete(k);
        }
    }
    return next();
};

const uploadsDir = path.join(process.cwd(), 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

// 1. CRITICAL: This allows your server to read JSON bodies
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());
app.use(cors({
    origin: (origin, callback) => {
        if (isOriginAllowed(origin)) {
            return callback(null, true);
        }
        return callback(new Error(`CORS origin denied: ${origin}`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
}));
app.use(
    '/uploads',
    cors({
        origin: (origin, callback) => callback(null, isOriginAllowed(origin)),
        methods: ['GET', 'HEAD'],
    }),
    express.static(uploadsDir, {
        maxAge: '7d',
        setHeaders: (res) => {
            res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox;");
            res.setHeader('X-Content-Type-Options', 'nosniff');
        },
    })
);

app.get(['/healthz', '/api/health'], (req, res) => {
    res.status(200).json({
        ok: true,
        service: 'bati-administration-api',
        dbConnected: mongoose.connection.readyState === 1,
        timestamp: new Date().toISOString(),
    });
});

app.get('/baseApi', (req, res) => {
    res.send('hello from base api');
});

app.use('/baseApi/UserRouter/login', authRateLimiter);
app.use('/baseApi/UserRouter/signup', authRateLimiter);
app.use('/baseApi/UserRouter/googleSignin', authRateLimiter);
app.use('/baseApi/UserRouter/forgetpassword', authRateLimiter);
app.use('/baseApi/UserRouter/reset-password', authRateLimiter);

app.use('/baseApi/UserRouter', UserRouter);
app.use('/baseApi/PostRouter', postrouter);
app.use('/api/posts', postrouter);
app.use('/baseApi/SectorRouter', SectorRoute);
app.use('/baseApi/SectorStaffRouter', SectorStaffRoute);
app.use('/api/sector-staff', SectorStaffRoute);
app.use('/baseApi/NotificationRouter', NotificationRoute);
app.use('/api/notifications', NotificationRoute);
app.use('/baseApi/ChatRouter', chatRoute);
app.use('/baseApi/TicketRouter', TicketRouter);
app.use('/api/tickets', TicketRouter);
app.use('/baseApi/AuditRouter', AuditRouter);
app.use('/api/audit', AuditRouter);
app.use('/baseApi/MSRIRouter', MSRIRouter);
app.use('/api/msri', MSRIRouter);

// Unknown API routes return structured JSON 404 instead of falling through to HTML
app.use(['/api', '/baseApi'], (req, res) => {
    return res.status(404).json({
        success: false,
        statusCode: 404,
        message: `API route not found: ${req.method} ${req.originalUrl}`,
    });
});

// Production SPA serving (Docker builds copy frontend/dist into ./public)
const publicCandidate = path.join(process.cwd(), 'public');
const distCandidate = path.resolve(process.cwd(), '../frontend/dist');
const spaDir = fs.existsSync(path.join(publicCandidate, 'index.html'))
    ? publicCandidate
    : fs.existsSync(path.join(distCandidate, 'index.html'))
        ? distCandidate
        : null;

if (spaDir) {
    const indexHtmlPath = path.join(spaDir, 'index.html');
    const cachedIndexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
    const escapeHtml = (val = '') =>
        String(val)
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

    const sendFreshIndexHtml = (res) => {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        return res.sendFile(indexHtmlPath);
    };

    const assetsDir = path.join(spaDir, 'assets');
    if (fs.existsSync(assetsDir)) {
        app.use('/assets', express.static(assetsDir, { maxAge: '1y', immutable: true }));
    }
    app.use(express.static(spaDir, { index: false, maxAge: '1h' }));
    app.get(/^(?!\/(?:api|baseApi|uploads|healthz)(?:\/|$)).*/, async (req, res) => {
        const pathMatch = req.path.match(/^\/post\/([a-fA-F0-9]{24})\/?$/);
        const queryPost = typeof req.query.post === 'string' && /^[a-fA-F0-9]{24}$/.test(req.query.post)
            ? req.query.post
            : null;
        const postId = pathMatch?.[1] || queryPost;

        if (!postId || mongoose.connection.readyState !== 1) {
            return sendFreshIndexHtml(res);
        }

        try {
            const post = await Post.findById(postId)
                .select('title sector content mediaUrl mediaUrls')
                .lean();
            if (!post) {
                return sendFreshIndexHtml(res);
            }
            const ogTitle = escapeHtml(
                `${post.title || 'Municipal Bulletin'} — ${post.sector || 'Bati City Administration'}`
            );
            const rawBody = String(post.content || '').trim().replace(/\s+/g, ' ');
            const ogDesc = escapeHtml(
                rawBody ? (rawBody.length > 180 ? `${rawBody.slice(0, 180)}...` : rawBody) : ogTitle
            );
            const baseOrigin = (
                process.env.FRONTEND_URL ||
                `${req.protocol}://${req.get('host') || 'localhost'}`
            ).replace(/\/$/, '');
            const canonicalUrl = escapeHtml(`${baseOrigin}/post/${postId}`);
            const rawMediaItems = Array.isArray(post.mediaUrls) && post.mediaUrls.length > 0
                ? post.mediaUrls
                : post.mediaUrl
                    ? [post.mediaUrl]
                    : [];
            const firstImage = rawMediaItems.find((item) =>
                item && !/\.(mp4|webm|ogg|mov)(\?|$)/i.test(String(item))
            );
            const resolvedImage = firstImage
                ? escapeHtml(
                    /^https?:\/\//i.test(firstImage)
                        ? firstImage
                        : `${baseOrigin}${firstImage.startsWith('/') ? '' : '/'}${firstImage}`
                )
                : '';

            let html = cachedIndexHtml
                .replace(/<title>.*?<\/title>/i, `<title>${ogTitle}</title>`)
                .replace(
                    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
                    `<meta property="og:title" content="${ogTitle}" />`
                )
                .replace(
                    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
                    `<meta property="og:description" content="${ogDesc}" />`
                )
                .replace(
                    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
                    `<meta property="og:url" content="${canonicalUrl}" />`
                )
                .replace(
                    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
                    `<meta name="twitter:title" content="${ogTitle}" />`
                )
                .replace(
                    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
                    `<meta name="twitter:description" content="${ogDesc}" />`
                );

            html = resolvedImage
                ? html
                    .replace(
                        /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
                        `<meta property="og:image" content="${resolvedImage}" />`
                    )
                    .replace(
                        /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
                        `<meta name="twitter:image" content="${resolvedImage}" />`
                    )
                : html
                    .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>\s*/i, '')
                    .replace(/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>\s*/i, '');

            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            return res.type('html').send(html);
        } catch {
            return sendFreshIndexHtml(res);
        }
    });
}

// 2. Error-handling middleware MUST be (err, req, res, next)
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const isProd = process.env.NODE_ENV === 'production';
    const message =
        isProd && statusCode >= 500
            ? 'Internal Server Error'
            : err.message || 'Internal Server Error';
    if (!isProd) {
        console.error('Server error:', statusCode, err.message);
    }
    return res.status(statusCode).json({
        success: false,
        statusCode,
        message
    });
});

// 3. Connect to DB, then start server cleanly with graceful shutdown
let server = null;
DBconnection()
    .then(() => {
        startAuditRotationScheduler();
        server = app.listen(PORT, () => console.log(`The server is running on port ${PORT}`));
    })
    .catch((error) => {
        console.error('Database connection failed:', error.message);
        process.exitCode = 1;
    });

const shutdown = (signal) => {
    console.log(`Received ${signal}. Closing HTTP server and MongoDB connection...`);
    const finalize = () => {
        mongoose.connection
            .close(false)
            .then(() => process.exit(0))
            .catch(() => process.exit(1));
    };
    if (server) {
        server.close(finalize);
    } else {
        finalize();
    }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// js oject can.t be sent by through internet and can.t be run out of browther the run only in browther frontend 
    //nodejs is runtime inviroment it is engine that make make js object to run in server 
// Express is a framework (a library of pre-written tools) built on top of Node.js.
//It takes the raw power of Node.js and wraps it in easy-to-use shortcuts. It makes building a server clean, fast, and simple.

// The Car Analogy 🚗
// Node.js is the engine and the chassis. It has raw power and can make things move, but it has no steering wheel, no seats, and no dashboard—driving it directly is extremely difficult.

// Express is the car body, steering wheel, and dashboard built around that engine. It makes the car actually comfortable and easy to drive.

// Node.js is the kitchen itself (the stove, electricity, and room to work).

// Express organizes the incoming data so you don't have to do it from scratch. and Express acts like an assistant who catches the incoming package, unpacks it, neatens it up, and puts it nicely onto a tray right in front of you.

// You (the chef) are the one actually chopping, mixing, and manipulating the ingredients.



// express make avery thing confortable for runing in nodejs while the nodejs run the confortable thing made confortable by express, to to be manupulated by code  manipulation is done code write 

// To summarize your exact point: core point

// Node.js is the heavy engine that runs the code and keeps the server alive.

// Express is the layer that takes all the messy, accepting incoming data complicated network stuff and makes it comfortable and easy to work with (like automatically catching data, parsing the JSON string, and putting it neatly into req.body).

// You take that comfortable data and write the code to manipulate it, check databases, and build your application logic.