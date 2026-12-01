import crypto from 'node:crypto';
import EventEmitter from 'node:events';
import mongoose from 'mongoose';
import SecurityAuditLog from '../Model/SecurityAuditLog.js';

/**
 * Internal Asynchronous Event-Driven Audit Queue.
 *
 * Pushes security events into an in-memory ring/FIFO queue and schedules
 * out-of-band persistence via a background worker loop so the primary
 * HTTP request-response cycle is never blocked by database writes.
 */
class AsyncAuditQueue extends EventEmitter {
    constructor() {
        super();
        this.queue = [];
        this.isProcessing = false;
        this.batchSize = 25;
        this.stats = {
            enqueued: 0,
            processed: 0,
            failed: 0,
            lastFlushMs: 0,
        };
    }

    /**
     * Non-blocking enqueue (< 1ms on primary thread).
     * @param {Object} eventPayload
     * @returns {string} eventId
     */
    enqueue(eventPayload) {
        const eventId = eventPayload?.eventId || crypto.randomUUID();
        const entry = {
            eventId,
            eventType: eventPayload?.eventType || 'AUTH_FAILURE',
            severity: eventPayload?.severity || 'INFO',
            actorId: eventPayload?.actorId ? String(eventPayload.actorId) : null,
            actorRole: eventPayload?.actorRole || 'anonymous',
            actorSector: eventPayload?.actorSector || null,
            targetResource: eventPayload?.targetResource || '',
            targetId: eventPayload?.targetId ? String(eventPayload.targetId) : '',
            ipAddress: eventPayload?.ipAddress || '',
            message: eventPayload?.message || 'Security audit event recorded.',
            metadata: eventPayload?.metadata || {},
            queuedAt: new Date(),
        };

        this.queue.push(entry);
        this.stats.enqueued += 1;

        if (!this.isProcessing) {
            setImmediate(() => this._processQueue());
        }

        return eventId;
    }

    async _processQueue() {
        if (this.isProcessing || this.queue.length === 0) return;
        this.isProcessing = true;

        try {
            while (this.queue.length > 0) {
                const batch = this.queue.splice(0, this.batchSize).map((item) => ({
                    ...item,
                    processedAt: new Date(),
                }));

                const start = performance.now();
                try {
                    // Only attempt MongoDB write when Mongoose is connected
                    if (mongoose.connection.readyState === 1) {
                        await SecurityAuditLog.insertMany(batch, { ordered: false });
                    }
                    this.stats.processed += batch.length;
                    this.stats.lastFlushMs = Number((performance.now() - start).toFixed(2));
                    this.emit('flushed', batch.length);
                } catch (err) {
                    this.stats.failed += batch.length;
                    console.error('[AuditQueue] Worker flush error:', err.message);
                }
            }
        } finally {
            this.isProcessing = false;
            if (this.queue.length > 0) {
                setImmediate(() => this._processQueue());
            }
        }
    }

    /**
     * Wait until all currently queued events are drained (useful for graceful shutdown & tests).
     */
    async drain() {
        if (this.queue.length === 0 && !this.isProcessing) return;
        await this._processQueue();
    }

    getStats() {
        return {
            ...this.stats,
            pending: this.queue.length,
            isProcessing: this.isProcessing,
        };
    }
}

export const auditQueue = new AsyncAuditQueue();

/**
 * Convenience helper to record a security event asynchronously.
 */
export const emitSecurityAudit = (payload) => auditQueue.enqueue(payload);

export default auditQueue;
