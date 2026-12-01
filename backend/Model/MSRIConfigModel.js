import mongoose from 'mongoose';

const msriConfigSchema = new mongoose.Schema(
    {
        configKey: {
            type: String,
            default: 'default',
            unique: true,
        },
        aiProvider: {
            type: String,
            enum: ['gemini-free-tier', 'heuristic-free'],
            default: 'gemini-free-tier',
        },
        positiveThreshold: {
            type: Number,
            default: 0.2,
            min: -1,
            max: 1,
        },
        negativeThreshold: {
            type: Number,
            default: -0.2,
            min: -1,
            max: 1,
        },
        ratingWeight: {
            type: Number,
            default: 0.65,
            min: 0,
            max: 1,
        },
        velocityWeight: {
            type: Number,
            default: 0.35,
            min: 0,
            max: 1,
        },
        updatedBy: {
            type: String,
            default: 'system',
        },
    },
    { timestamps: true }
);

export const MSRIConfigModel =
    mongoose.models.MSRIConfig || mongoose.model('MSRIConfig', msriConfigSchema);

export default MSRIConfigModel;
