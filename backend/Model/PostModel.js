import mongoose from 'mongoose';

const commentReplySchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        userName: { type: String, required: true },
        userRole: { type: String, default: 'user' },
        userSector: { type: String, default: '' },
        userAvatar: { type: String, default: '' },
        text: { type: String, required: true },
        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        dislikes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    },
    {
        timestamps: true,
    }
);

const commentSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        userName: { type: String, required: true },
        userRole: { type: String, default: 'user' },
        userSector: { type: String, default: '' },
        userAvatar: { type: String, default: '' },
        text: { type: String, required: true },
        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        dislikes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        replies: [commentReplySchema],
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
            index: true,
        },
        pinnedAt: {
            type: Date,
            default: null,
        },
        isRepost: {
            type: Boolean,
            default: false,
            index: true,
        },
        originalPostId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Post',
            default: null,
            index: true,
        },
        repostNote: {
            type: String,
            default: '',
            trim: true,
        },
        repostCount: {
            type: Number,
            default: 0,
        },
        repostedBy: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'UserModel',
            },
        ],
        repostEntries: [
            {
                user: { type: mongoose.Schema.Types.ObjectId, ref: 'UserModel', required: true },
                name: { type: String, default: '' },
                avatar: { type: String, default: '' },
                sector: { type: String, default: '' },
                role: { type: String, default: 'user' },
                comment: { type: String, default: '', trim: true },
                createdAt: { type: Date, default: Date.now },
            },
        ],
        lastActivityAt: {
            type: Date,
            default: Date.now,
            index: true,
        },
        isArchived: {
            type: Boolean,
            default: false,
            index: true,
        },
        archivedAt: {
            type: Date,
            default: null,
        },
        reposter: {
            userId: { type: String, default: '' },
            name: { type: String, default: '' },
            role: { type: String, default: '' },
            avatar: { type: String, default: '' },
            sector: { type: String, default: '' },
            sectorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Sector', default: null },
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
            lineSpacing: {
                type: String,
                enum: ['snug', 'relaxed', 'loose'],
                default: 'relaxed',
            },
            dropCap: {
                type: Boolean,
                default: false,
            },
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

postSchema.index({ createdAt: -1 });
postSchema.index({ isPinned: -1, pinnedAt: -1, lastActivityAt: -1, createdAt: -1 });
postSchema.index({ sector: 1, createdAt: -1 });
postSchema.index({ sectorId: 1, createdAt: -1 });

const Post = mongoose.model('Post', postSchema);
export default Post;