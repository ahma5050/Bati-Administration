import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import mongoose from 'mongoose';
import SecurityAuditLog from '../Model/SecurityAuditLog.js';

const ARCHIVE_DIR = path.join(process.cwd(), 'archives', 'audit');
const CURSOR_FILE = path.join(ARCHIVE_DIR, '.rotation-cursor.json');
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function readCursorDate() {
    try {
        if (fs.existsSync(CURSOR_FILE)) {
            const raw = JSON.parse(fs.readFileSync(CURSOR_FILE, 'utf8'));
            return raw?.lastRotatedAt ? new Date(raw.lastRotatedAt) : null;
        }
    } catch {
        // Ignore corrupted cursor
    }
    return null;
}

function writeCursorDate(date) {
    fs.mkdirSync(ARCHIVE_DIR, { recursive: true });
    fs.writeFileSync(
        CURSOR_FILE,
        JSON.stringify({ lastRotatedAt: date.toISOString() }, null, 2),
        'utf8'
    );
}

/**
 * Automated 30-day Audit Log Rotation to Compressed Cold Storage (.jsonl.gz).
 * Respects forensic immutability: never deletes or mutates MongoDB audit documents;
 * exports logs older than 30 days into gzipped cold storage archives and advances
 * the rotation cursor so each log is archived exactly once.
 */
export async function rotateOldAuditLogs(cutoffDays = 30) {
    if (mongoose.connection.readyState !== 1) {
        return { rotatedCount: 0, archivePath: null, skipped: 'DB_NOT_CONNECTED' };
    }

    const cutoffDate = new Date(Date.now() - cutoffDays * 24 * 60 * 60 * 1000);
    const lastCursor = readCursorDate();

    const query = {
        createdAt: {
            $lte: cutoffDate,
            ...(lastCursor ? { $gt: lastCursor } : {}),
        },
    };

    const logsToArchive = await SecurityAuditLog.find(query).sort({ createdAt: 1 }).lean();
    if (logsToArchive.length === 0) {
        return { rotatedCount: 0, archivePath: null };
    }

    fs.mkdirSync(ARCHIVE_DIR, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const archivePath = path.join(ARCHIVE_DIR, `audit-cold-${stamp}.jsonl.gz`);

    const jsonl = logsToArchive.map((doc) => JSON.stringify(doc)).join('\n') + '\n';
    const compressed = zlib.gzipSync(Buffer.from(jsonl, 'utf8'));
    fs.writeFileSync(archivePath, compressed);

    const newestArchived = logsToArchive[logsToArchive.length - 1].createdAt;
    writeCursorDate(new Date(newestArchived));

    return {
        rotatedCount: logsToArchive.length,
        archivePath,
        cutoffDate: cutoffDate.toISOString(),
    };
}

export function listColdStorageArchives() {
    if (!fs.existsSync(ARCHIVE_DIR)) return [];
    return fs
        .readdirSync(ARCHIVE_DIR)
        .filter((name) => name.endsWith('.jsonl.gz'))
        .map((name) => {
            const fullPath = path.join(ARCHIVE_DIR, name);
            const stat = fs.statSync(fullPath);
            return {
                fileName: name,
                sizeBytes: stat.size,
                createdAt: stat.mtime,
            };
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function startAuditRotationScheduler() {
    // Run daily check for logs > 30 days old
    const intervalMs = 24 * 60 * 60 * 1000;
    const timer = setInterval(() => {
        rotateOldAuditLogs(30).catch((err) =>
            console.error('[AuditRotation] Scheduled rotation error:', err.message)
        );
    }, intervalMs);
    if (timer.unref) timer.unref();
    return timer;
}
