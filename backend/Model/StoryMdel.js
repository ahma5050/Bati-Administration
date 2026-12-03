import mongoose from 'mongoose';

const storySchema = new mongoose.Schema(
    {
        userId: { type: String, required: true },
        title: { type: String, required: true, trim: true },
        sector: { type: String, required: true, default: 'Administration' },
        badge: { type: String, default: 'URGENT BRIEFING' },
        themeColor: {
            type: String,
            enum: ['crimson', 'indigo', 'emerald', 'amber', 'slate'],
            default: 'indigo',
        },
        textFormatting: {
            align: {
                type: String,
                enum: ['left', 'center', 'right', 'justify'],
                default: 'left',
            },
            fontSize: {
                type: String,
                enum: ['sm', 'base', 'lg'],
                default: 'base',
            },
        },
        content: { type: String, required: true },

        // Keep mediaUrl for backwards compatibility, add mediaUrls for multiple uploads
        mediaUrl: { type: String, default: '' },
        mediaUrls: { type: [String], default: [] },

        // Unique user ID tracking (same pattern as your Post likes/dislikes)
        likes: { type: [String], default: [] },
        views: { type: [String], default: [] },

        createdAt: {
            type: Date,
            default: Date.now,
            expires: 86400, // Automatically deletes document after 24 hours
        },
    },
    { timestamps: true }
);

storySchema.index({ userId: 1, createdAt: -1 });
storySchema.index({ sector: 1, createdAt: -1 });

const Story = mongoose.model('Story', storySchema);
export default Story;