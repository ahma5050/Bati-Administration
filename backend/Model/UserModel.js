import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
    {
        userName: { type: String, required: true, trim: true },
        email: { type: String, unique: true, required: true, lowercase: true, trim: true },
        password: { type: String, required: true },
        profilepic: { type: String, default: "" },

        // Account control & Permissions for City Administration
        status: { type: String, enum: ['approved', 'rejected', 'pending'], default: 'approved' },
        role: { type: String, enum: ['user', 'admin', 'superadmin'], default: 'user' },
        sector: { type: String, default: '', trim: true },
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

export const UserModel =
    mongoose.models.UserModel || mongoose.model('UserModel', UserSchema);