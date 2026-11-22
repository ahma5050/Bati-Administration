import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        userName: { type: String, required: true },
        userRole: { type: String, default: 'user' },
        text: { type: String, required: true },
        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    },
    {
        timestamps: true,
    }
);
  

const postSchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
        },
        sector: {
            type: String,
            required: true,
            default: 'Kentiba Office',
        },
        poster: {
            name: { type: String, default: 'Municipal Admin' },
            role: { type: String, default: 'Official Publisher' },
            avatar: { type: String, default: '' },
        },
        category: {
            type: String,
            default: 'announcement', // announcement, press-release, project, emergency, tender
        },
        priority: {
            type: String,
            default: 'standard', // standard, important, urgent
        },
        isPinned: {
            type: Boolean,
            default: false,
        },
        tags: {
            type: [String],
            default: [],
        },
        caption: {
            type: String,
            default: '',
        },
        content: {
            type: String,
            required: true,
        },
        mediaUrl: {
            type: String,
            default: '',
        },
        mediaUrls: {
            type: [String],
            default: [],
        },
        mediaType: {
            type: String,
            default: 'none', // none, image, video
        },
        allowDownload: {
            type: Boolean,
            default: true,
        },
        disableDownload: {
            type: Boolean,
            default: false,
        },
        watermarkEnabled: {
            type: Boolean,
            default: false,
        },
        watermarkText: {
            type: String,
            default: 'BATI MUNICIPALITY',
        },
        // Engagement
        likes: {
            type: [String],
            default: [],
        },
        dislikes: {
            type: [String],
            default: [],
        },
        sharesCount: {
            type: Number,
            default: 0,
        },
        viewsCount: {
            type: Number,
            default: 0,
        },
        // Embedded comments array
        comments: [commentSchema],
    },
    {
        timestamps: true,
    }
);

const Post = mongoose.model('Post', postSchema);
export default Post;