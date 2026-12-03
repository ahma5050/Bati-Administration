import mongoose from 'mongoose';
import crypto from 'node:crypto';

const UserSchema = new mongoose.Schema(
    {
        userID: { type: String, default: () => crypto.randomUUID(), unique: true, index: true },
        userName: { type: String, required: true, trim: true },
        email: { type: String, unique: true, required: true, lowercase: true, trim: true },
        password: { type: String, required: true },
        profilepic: { type: String, default: "" },

        // Account control & Permissions for City Administration
        status: { type: String, enum: ['approved', 'rejected', 'pending'], default: 'approved' },
        role: { type: String, enum: ['user', 'sector_staff', 'admin', 'superadmin'], default: 'user' },
        accountClass: { type: String, enum: ['CITIZEN', 'MUNICIPAL_PERSONNEL'], default: 'CITIZEN' },
        sector: { type: String, default: '', trim: true },
        sectorID: { type: String, default: null, index: true },
        sectorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Sector', default: null, index: true },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'UserModel', default: null },
        isActive: { type: Boolean, default: true, index: true },
        tokenVersion: { type: Number, default: 0 },
        permissions: {
            canPublishPosts: { type: Boolean, default: false },
            canManageTickets: { type: Boolean, default: false },
            canRepost: { type: Boolean, default: false },
        },
        isVerified: { type: Boolean, default: false },
        verificationHash: { type: String, default: null },
        termsAccepted: { type: Boolean, required: true, default: false },

        // Chat moderation & block state
        chatBlocked: { type: Boolean, default: false, index: true },
        chatBlockedUntil: { type: Date, default: null },
        chatBlockReason: { type: String, default: '', trim: true },
        chatBlockedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'UserModel', default: null },
        chatBlockedAt: { type: Date, default: null },

        // City Administration Office relations
        officeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Sector', default: null },
        followingOffices: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Sector' }],

        // Password Reset Fields
        resetPasswordToken: { type: String, default: null },
        resetPasswordExpire: { type: Date, default: null },
        savedPosts: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Post',
            },
        ],
    },
    { timestamps: true }
);

UserSchema.index({ role: 1, isActive: 1 });
UserSchema.index({ sectorID: 1, role: 1 });

export const UserModel =
    mongoose.models.UserModel || mongoose.model('UserModel', UserSchema);