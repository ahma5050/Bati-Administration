import mongoose from 'mongoose';

const securityAuditLogSchema = new mongoose.Schema(
    {
        eventId: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        eventType: {
            type: String,
            enum: [
                'AUTH_FAILURE',
                'AUTH_SUCCESS',
                'PERMISSION_ESCALATION',
                'RBAC_DENIED',
                'ROLE_CHANGE',
                'SECTOR_CREATED',
                'SECTOR_UPDATED',
                'SECTOR_DELETED',
                'VERIFICATION_ISSUED',
                'VERIFICATION_REVOKED',
                'TICKET_CREATED',
                'TICKET_TRANSITION',
                'BULLETIN_CUD',
                'POST_REPOSTED',
                'POST_PINNED',
                'SECTOR_STAFF_CREATED',
                'SECTOR_STAFF_UPDATED',
                'SECTOR_STAFF_SUSPENDED',
                'SECTOR_SUSPENDED',
                'CHAT_DEPRECATED_ATTEMPT',
            ],
            required: true,
            index: true,
        },
        severity: {
            type: String,
            enum: ['INFO', 'WARN', 'HIGH', 'CRITICAL'],
            default: 'INFO',
            index: true,
        },
        actorId: {
            type: String,
            default: null,
            index: true,
        },
        actorRole: {
            type: String,
            default: 'anonymous',
        },
        actorSector: {
            type: String,
            default: null,
        },
        targetResource: {
            type: String,
            default: '',
        },
        targetId: {
            type: String,
            default: '',
        },
        ipAddress: {
            type: String,
            default: '',
        },
        message: {
            type: String,
            required: true,
        },
        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        queuedAt: {
            type: Date,
            default: Date.now,
        },
        processedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true }
);

securityAuditLogSchema.index({ createdAt: -1 });

// Forensic Compliance: Strictly prohibit update or delete operations on audit records
const blockImmutableMutation = function () {
    throw new Error('FORENSIC_IMMUTABILITY_VIOLATION: Audit logs are strictly immutable and cannot be modified or deleted.');
};

securityAuditLogSchema.pre('updateOne', blockImmutableMutation);
securityAuditLogSchema.pre('updateMany', blockImmutableMutation);
securityAuditLogSchema.pre('findOneAndUpdate', blockImmutableMutation);
securityAuditLogSchema.pre('deleteOne', blockImmutableMutation);
securityAuditLogSchema.pre('deleteMany', blockImmutableMutation);
securityAuditLogSchema.pre('findOneAndDelete', blockImmutableMutation);

export const SecurityAuditLog =
    mongoose.models.SecurityAuditLog ||
    mongoose.model('SecurityAuditLog', securityAuditLogSchema);

export default SecurityAuditLog;
