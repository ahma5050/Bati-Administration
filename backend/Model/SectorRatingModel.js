import mongoose from 'mongoose';
import crypto from 'node:crypto';

const sectorRatingSchema = new mongoose.Schema(
    {
        ratingID: {
            type: String,
            default: () => crypto.randomUUID(),
            unique: true,
            index: true,
        },
        ticketID: {
            type: String,
            required: true,
            unique: true, // One rating per resolved civic ticket
            index: true,
        },
        citizenID: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'UserModel',
            required: true,
            index: true,
        },
        citizenName: {
            type: String,
            default: 'Verified Citizen',
        },
        targetSectorID: {
            type: String,
            required: true,
            index: true,
        },
        sectorName: {
            type: String,
            required: true,
            index: true,
        },
        stars: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
        },
        comment: {
            type: String,
            default: '',
            trim: true,
        },
        aiSentimentScore: {
            type: Number,
            default: 0,
        },
        aiSentimentLabel: {
            type: String,
            enum: ['Positive', 'Neutral', 'Negative'],
            default: 'Neutral',
        },
        aiProvider: {
            type: String,
            default: 'heuristic-free',
        },
        isExpunged: {
            type: Boolean,
            default: false,
            index: true,
        },
        expungedReason: {
            type: String,
            default: '',
        },
    },
    { timestamps: true }
);

export const SectorRatingModel =
    mongoose.models.SectorRating || mongoose.model('SectorRating', sectorRatingSchema);

export default SectorRatingModel;
