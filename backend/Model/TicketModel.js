import mongoose from 'mongoose';
import crypto from 'node:crypto';

const ticketSchema = new mongoose.Schema(
    {
        ticketID: {
            type: String,
            default: () => crypto.randomUUID(),
            unique: true,
            index: true,
        },
        trackingCode: {
            type: String,
            unique: true,
            uppercase: true,
            trim: true,
        },
        citizenID: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'UserModel',
            required: true,
            index: true,
        },
        citizenName: {
            type: String,
            default: 'Bati Citizen',
            trim: true,
        },
        targetSectorID: {
            type: String,
            required: true,
            index: true,
        },
        sectorName: {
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
        status: {
            type: String,
            enum: ['Open', 'In Progress', 'Resolved', 'Escalated'],
            default: 'Open',
            index: true,
        },
        priority: {
            type: String,
            enum: ['Low', 'Medium', 'High', 'Urgent'],
            default: 'Medium',
            index: true,
        },
        resolutionNote: {
            type: String,
            default: '',
            trim: true,
        },
        attachments: [
            {
                url: { type: String, required: true, trim: true },
                mediaType: {
                    type: String,
                    enum: ['image', 'video', 'audio', 'file'],
                    default: 'file',
                },
                mimeType: { type: String, default: '' },
                originalName: { type: String, default: '' },
                size: { type: Number, default: 0 },
            },
        ],
        resolvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'UserModel',
            default: null,
        },
        resolvedAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

ticketSchema.index({ targetSectorID: 1, status: 1, createdAt: -1 });
ticketSchema.index({ citizenID: 1, createdAt: -1 });

export const TicketModel =
    mongoose.models.Ticket || mongoose.model('Ticket', ticketSchema);

export default TicketModel;
