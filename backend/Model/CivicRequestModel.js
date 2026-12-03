import mongoose from 'mongoose';

const civicRequestSchema = new mongoose.Schema(
    {
        trackingId: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
        },
        type: {
            type: String,
            enum: ['inquiry', 'incident'],
            default: 'inquiry', // 'inquiry' = message to sector admin, 'incident' = emergency/accident report
        },
        sector: {
            type: String,
            required: true,
            trim: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
            trim: true,
        },
        location: {
            type: String,
            default: 'Bati Central Administrative Area',
            trim: true,
        },
        severity: {
            type: String,
            enum: ['low', 'medium', 'high', 'critical'],
            default: 'medium',
        },
        citizenName: {
            type: String,
            default: 'Anonymous Citizen',
            trim: true,
        },
        citizenEmail: {
            type: String,
            default: '',
            trim: true,
        },
        citizenPhone: {
            type: String,
            default: '',
            trim: true,
        },
        userId: {
            type: String,
            default: null,
        },
        status: {
            type: String,
            enum: ['pending', 'in-progress', 'resolved', 'dismissed'],
            default: 'pending',
        },
        officialResponse: {
            type: String,
            default: '',
            trim: true,
        },
        respondedBy: {
            type: String,
            default: '',
        },
        resolvedAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

civicRequestSchema.index({ sector: 1, status: 1, createdAt: -1 });
civicRequestSchema.index({ userId: 1, createdAt: -1 });

const CivicRequest = mongoose.model('CivicRequest', civicRequestSchema);
export default CivicRequest;
