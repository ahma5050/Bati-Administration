import fs from 'fs';
import path from 'path';
import Post from '../Model/PostModel.js';
import Story from '../Model/StoryMdel.js';
import { UserModel } from '../Model/UserModel.js';

const generateSlug = (title) => {
    const baseSlug = String(title || 'bulletin')
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');

    return `${baseSlug || 'bulletin'}-${Date.now()}`;
};

const extractFilesList = (req) => {
    if (Array.isArray(req.files) && req.files.length > 0) {
        return req.files;
    }
    if (req.file) {
        return [req.file];
    }
    return [];
};

const detectMediaType = (files, fallbackExisting = 'none') => {
    if (!files || files.length === 0) return fallbackExisting;
    const hasVideo = files.some((file) => file.mimetype?.startsWith('video'));
    return hasVideo ? 'video' : 'image';
};

// 1. Create Post (Official Sector Bulletin / News)
export const createPost = async (req, res) => {
    try {
        if (!req.body.title || !req.body.content) {
            return res.status(400).json({
                success: false,
                message: 'Title and content are required.',
            });
        }

        const slug = generateSlug(req.body.title);
        const uploadedFiles = extractFilesList(req);
        const mediaUrls = uploadedFiles.map((file) => `/uploads/${file.filename}`);
        const mediaUrl = mediaUrls[0] || '';
        const mediaType = detectMediaType(uploadedFiles, 'none');

        const isSuperAdmin = req.user?.role === 'superadmin';
        const postSector = isSuperAdmin
            ? (req.body.sector || 'Office of the Mayor (Kentiba Office)')
            : (req.user?.sector || req.body.sector || 'Administration');

        const allowDownload =
            req.body.allowDownload === undefined
                ? true
                : req.body.allowDownload === 'true' || req.body.allowDownload === true;

        const newPost = new Post({
            userId: req.user?.id || req.user?._id || req.body.userId || 'admin-system',
            title: req.body.title.trim(),
            slug,
            sector: postSector,
            poster: {
                name:
                    req.user?.userName ||
                    req.user?.name ||
                    (isSuperAdmin ? 'Kentiba Office' : `${postSector} Admin`),
                role: isSuperAdmin ? 'Mayor Executive Office' : `${postSector} Manager`,
                avatar: req.user?.profilepic || '',
            },
            category: req.body.category || 'announcement',
            priority: req.body.priority || 'normal',
            isPinned: req.body.isPinned === 'true' || req.body.isPinned === true,
            tags: req.body.tags
                ? (Array.isArray(req.body.tags)
                    ? req.body.tags
                    : String(req.body.tags)
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean))
                : [],
            caption: req.body.caption || '',
            content: req.body.content.trim(),
            mediaUrl,
            mediaUrls,
            mediaType,
            allowDownload,
            disableDownload: !allowDownload,
            watermarkEnabled:
                req.body.enableWatermark === 'true' || req.body.enableWatermark === true,
            watermarkText: req.body.watermarkText || `${postSector.toUpperCase()} - BATI`,
        });

        const savedPost = await newPost.save();

        return res.status(201).json({
            success: true,
            message: 'Official municipal bulletin published successfully!',
            post: savedPost,
        });
    } catch (error) {
        console.error('Post creation error:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal server error while publishing bulletin.',
        });
    }
};

// 2. Get All Posts (with optional filtering by sector, category, search, priority)
export const getAllPosts = async (req, res, next) => {
    try {
        const { sector, category, priority, search } = req.query;
        let query = {};

        if (sector && sector !== 'all') {
            query.sector = sector;
        }

        if (category && category !== 'all') {
            query.category = category;
        }

        if (priority && priority !== 'all') {
            query.priority = priority;
        }

        if (search && search.trim()) {
            query.$or = [
                { title: { $regex: search.trim(), $options: 'i' } },
                { content: { $regex: search.trim(), $options: 'i' } },
                { tags: { $regex: search.trim(), $options: 'i' } },
            ];
        }

        const posts = await Post.find(query).sort({ isPinned: -1, createdAt: -1 });
        res.status(200).json({ success: true, count: posts.length, posts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 3. Get single post by ID
export const getPostById = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ success: false, message: 'Bulletin not found.' });
        }
        // Increment views count
        post.viewsCount = (post.viewsCount || 0) + 1;
        await post.save();

        res.status(200).json({ success: true, post });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 4. Update an existing post by ID (RBAC Protected)
export const updatePost = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ success: false, message: 'Bulletin not found.' });
        }

        // Permission check: Superadmin or Author or Sector Admin of same sector
        const isSuperAdmin = req.user?.role === 'superadmin';
        const isAuthor = String(post.userId) === String(req.user?.id);
        const isSameSectorAdmin = req.user?.role === 'admin' && req.user?.sector === post.sector;

        if (!isSuperAdmin && !isAuthor && !isSameSectorAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Access denied: You are not authorized to update this bulletin.',
            });
        }

        let mediaUrl = post.mediaUrl;
        let mediaType = post.mediaType;

        if (req.file) {
            if (post.mediaUrl && post.mediaUrl.startsWith('/uploads/')) {
                const relativePath = post.mediaUrl.slice(1);
                const oldPath = path.join(path.resolve(), relativePath);
                if (fs.existsSync(oldPath)) {
                    fs.unlinkSync(oldPath);
                }
            }
            mediaUrl = `/uploads/${req.file.filename}`;
            mediaType = req.file.mimetype.startsWith('video') ? 'video' : 'image';
        }

        const updatedData = {
            title: req.body.title || post.title,
            sector: isSuperAdmin ? (req.body.sector || post.sector) : post.sector,
            category: req.body.category || post.category,
            priority: req.body.priority || post.priority,
            isPinned: req.body.isPinned !== undefined ? (req.body.isPinned === 'true' || req.body.isPinned === true) : post.isPinned,
            tags: req.body.tags
                ? (Array.isArray(req.body.tags) ? req.body.tags : req.body.tags.split(',').map(tag => tag.trim()))
                : post.tags,
            caption: req.body.caption !== undefined ? req.body.caption : post.caption,
            content: req.body.content || post.content,
            mediaUrl: mediaUrl,
            mediaType: mediaType,
            watermarkEnabled: req.body.enableWatermark === 'true' || req.body.enableWatermark === true,
            watermarkText: req.body.watermarkText || post.watermarkText,
        };

        const updatedPost = await Post.findByIdAndUpdate(req.params.id, updatedData, { returnDocument: 'after' });

        res.status(200).json({
            success: true,
            message: 'Bulletin updated successfully!',
            post: updatedPost,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 5. Delete post by ID (RBAC Protected)
export const deletePost = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ success: false, message: 'Bulletin not found.' });
        }

        // Permission check
        const isSuperAdmin = req.user?.role === 'superadmin';
        const isAuthor = String(post.userId) === String(req.user?.id);
        const isSameSectorAdmin = req.user?.role === 'admin' && req.user?.sector === post.sector;

        if (!isSuperAdmin && !isAuthor && !isSameSectorAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Access denied: You are not authorized to delete this bulletin.',
            });
        }

        if (post.mediaUrl && post.mediaUrl.startsWith('/uploads/')) {
            const relativePath = post.mediaUrl.slice(1);
            const filePath = path.join(path.resolve(), relativePath);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }

        await Post.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Municipal bulletin deleted successfully.',
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 6. Like / Unlike Post (removes dislike if liked)
export const likePost = async (req, res) => {
    try {
        const { userId } = req.body;
        if (!userId) return res.status(400).json({ message: 'User ID is required.' });

        const post = await Post.findById(req.params.postId);
        if (!post) return res.status(404).json({ message: 'Bulletin not found.' });

        if (!post.dislikes) post.dislikes = [];
        if (!post.likes) post.likes = [];

        const isLiked = post.likes.includes(userId);
        if (isLiked) {
            // Remove like
            post.likes = post.likes.filter((id) => id.toString() !== userId.toString());
        } else {
            // Add like and remove dislike if existing
            post.likes.push(userId.toString());
            post.dislikes = post.dislikes.filter((id) => id.toString() !== userId.toString());
        }

        await post.save();
        return res.status(200).json({
            success: true,
            likes: post.likes,
            dislikes: post.dislikes
        });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// 7. Dislike / Undislike Post (removes like if disliked)
export const dislikePost = async (req, res) => {
    try {
        const { userId } = req.body;
        if (!userId) return res.status(400).json({ message: 'User ID is required.' });

        const post = await Post.findById(req.params.postId);
        if (!post) return res.status(404).json({ message: 'Bulletin not found.' });

        if (!post.dislikes) post.dislikes = [];
        if (!post.likes) post.likes = [];

        const isDisliked = post.dislikes.includes(userId);
        if (isDisliked) {
            // Remove dislike
            post.dislikes = post.dislikes.filter((id) => id.toString() !== userId.toString());
        } else {
            // Add dislike and remove like if existing
            post.dislikes.push(userId.toString());
            post.likes = post.likes.filter((id) => id.toString() !== userId.toString());
        }

        await post.save();
        return res.status(200).json({
            success: true,
            likes: post.likes,
            dislikes: post.dislikes
        });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// 8. Share Post (increments share counter)
export const sharePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);
        if (!post) return res.status(404).json({ message: 'Bulletin not found.' });

        post.sharesCount = (post.sharesCount || 0) + 1;
        await post.save();

        return res.status(200).json({
            success: true,
            sharesCount: post.sharesCount,
            message: 'Share counter updated.',
        });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// 9. Add Comment
export const addComment = async (req, res) => {
    try {
        const { userId, userName, userRole, text } = req.body;
        if (!text || !text.trim()) {
            return res.status(400).json({ message: 'Comment text cannot be empty.' });
        }

        const post = await Post.findById(req.params.postId);
        if (!post) return res.status(404).json({ message: 'Bulletin not found.' });

        const newComment = {
            userId: userId || 'anonymous',
            userName: userName || 'Citizen User',
            userRole: userRole || 'user',
            text: text.trim(),
        };

        post.comments.push(newComment);
        await post.save();

        return res.status(201).json({ success: true, comments: post.comments });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

export const likeComment = async (req, res) => {
    try {
        const { postId, commentId } = req.params;
        const userId = req.user?._id || req.body.userId;

        if (!userId) {
            return res.status(401).json({ message: 'Sign in required to like comments.' });
        }

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found.' });
        }

        const comment = post.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ message: 'Comment not found.' });
        }

        if (!Array.isArray(comment.likes)) {
            comment.likes = [];
        }

        const userIdStr = String(userId);
        const existingIndex = comment.likes.findIndex((id) => String(id) === userIdStr);

        if (existingIndex === -1) {
            comment.likes.push(userId);
        } else {
            comment.likes.splice(existingIndex, 1);
        }

        await post.save();
        return res.status(200).json({ comments: post.comments });
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Server error' });
    }
};

// 10. Delete Comment
export const deleteComment = async (req, res) => {
    try {
        const { postId, commentId } = req.params;
        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ message: 'Bulletin not found.' });

        const comment = post.comments.id(commentId);
        if (!comment) return res.status(404).json({ message: 'Comment not found.' });

        // User can delete their own comment, or superadmin, or sector admin can moderate
        const isAuthor = String(comment.userId) === String(req.user?.id);
        const isSuperAdmin = req.user?.role === 'superadmin';
        const isSectorAdmin = req.user?.role === 'admin' && req.user?.sector === post.sector;

        if (!isAuthor && !isSuperAdmin && !isSectorAdmin) {
            return res.status(403).json({ message: 'Unauthorized to delete this comment.' });
        }

        comment.deleteOne();
        await post.save();

        return res.status(200).json({ success: true, comments: post.comments });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// 11. Get All Active Stories
export const getAllStories = async (req, res) => {
    try {
        const stories = await Story.find().sort({ createdAt: -1 });
        return res.status(200).json({ stories });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// 12. Create or Replace Story (Supports Multiple Images/Videos)
export const createStory = async (req, res) => {
    try {
        const { userId, title, sector, badge, content } = req.body;
        if (!title || !content) {
            return res.status(400).json({ message: 'Title and content are required.' });
        }

        const currentUserId = userId || req.user?.id || 'admin';

        // Handle both multiple files (req.files) and single file (req.file)
        const files = req.files || (req.file ? [req.file] : []);
        const mediaUrls = files.map((file) => `/uploads/${file.filename}`);
        const primaryMediaUrl = mediaUrls[0] || '';

        // Check if this user already has an active story and clean up old files
        const existingStory = await Story.findOne({ userId: currentUserId });

        if (existingStory) {
            const oldFiles = existingStory.mediaUrls?.length > 0
                ? existingStory.mediaUrls
                : existingStory.mediaUrl ? [existingStory.mediaUrl] : [];

            oldFiles.forEach((url) => {
                if (url && url.startsWith('/uploads/')) {
                    const relativePath = url.slice(1);
                    const filePath = path.resolve(relativePath);
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                    }
                }
            });

            await Story.findByIdAndDelete(existingStory._id);
        }

        const newStory = new Story({
            userId: currentUserId,
            title,
            sector: sector || req.user?.sector || 'Office of the Mayor (Kentiba Office)',
            badge: badge || 'URGENT BRIEFING',
            content,
            mediaUrl: primaryMediaUrl,
            mediaUrls,
            likes: [],
            views: []
        });

        await newStory.save();
        return res.status(201).json({ success: true, story: newStory });
    } catch (err) {
        console.error('SERVER CREATE STORY ERROR:', err);
        return res.status(500).json({ message: err.message });
    }
};

// 13. Delete Story (Cleans up all attached media files)
export const deleteStory = async (req, res) => {
    try {
        const { storyId } = req.params;
        const story = await Story.findById(storyId);

        if (!story) {
            return res.status(404).json({ message: 'Story not found.' });
        }

        const filesToDelete = story.mediaUrls?.length > 0
            ? story.mediaUrls
            : story.mediaUrl ? [story.mediaUrl] : [];

        filesToDelete.forEach((url) => {
            if (url && url.startsWith('/uploads/')) {
                const relativePath = url.slice(1);
                const filePath = path.resolve(relativePath);
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            }
        });

        await Story.findByIdAndDelete(storyId);
        return res.status(200).json({ success: true, message: 'Story deleted successfully.' });
    } catch (err) {
        console.error('SERVER DELETE STORY ERROR:', err);
        return res.status(500).json({ message: err.message });
    }
};

// 14. Like / Unlike Story
export const likeStory = async (req, res) => {
    try {
        const { storyId } = req.params;
        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({ message: 'User ID is required to like a story.' });
        }

        const story = await Story.findById(storyId);
        if (!story) {
            return res.status(404).json({ message: 'Story not found.' });
        }

        const alreadyLiked = story.likes.includes(userId);
        if (alreadyLiked) {
            story.likes = story.likes.filter((id) => id !== userId);
        } else {
            story.likes.push(userId);
        }

        await story.save();
        return res.status(200).json({ success: true, likes: story.likes });
    } catch (err) {
        console.error('SERVER LIKE STORY ERROR:', err);
        return res.status(500).json({ message: err.message });
    }
};

// 15. Record Unique Story View
export const viewStory = async (req, res) => {
    try {
        const { storyId } = req.params;
        const { userId } = req.body;

        const story = await Story.findById(storyId);
        if (!story) {
            return res.status(404).json({ message: 'Story not found.' });
        }

        // Track unique user ID or fallback to IP address for guest viewers
        const viewerIdentifier = userId || req.ip;
        if (viewerIdentifier && !story.views.includes(viewerIdentifier)) {
            story.views.push(viewerIdentifier);
            await story.save();
        }

        return res.status(200).json({
            success: true,
            views: story.views,
            viewsCount: story.views.length
        });
    } catch (err) {
        console.error('SERVER VIEW STORY ERROR:', err);
        return res.status(500).json({ message: err.message });
    }
};

// 16. Get Story Analytics for Admin Dashboard
export const getStoryStats = async (req, res) => {
    try {
        const stories = await Story.find().sort({ createdAt: -1 });
        const totalActiveStories = stories.length;
        const totalStoryViews = stories.reduce((sum, s) => sum + (s.views?.length || 0), 0);
        const totalStoryLikes = stories.reduce((sum, s) => sum + (s.likes?.length || 0), 0);

        return res.status(200).json({
            success: true,
            totalActiveStories,
            totalStoryViews,
            totalStoryLikes,
            stories
        });
    } catch (err) {
        console.error('SERVER STORY STATS ERROR:', err);
        return res.status(500).json({ message: err.message });
    }
};



export const toggleSavePost = async (req, res, next) => {
    try {
        const { postId } = req.params;
        const userId = req.user?.id || req.body.userId;

        if (!userId) {
            return res.status(401).json({ message: 'Authentication required.' });
        }

        const user = await UserModel.findById(userId).select('savedPosts');
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const alreadySaved = user.savedPosts.some((id) => String(id) === String(postId));

        const updatedUser = await UserModel.findByIdAndUpdate(
            userId,
            alreadySaved
                ? { $pull: { savedPosts: postId } }
                : { $addToSet: { savedPosts: postId } },
            { new: true }
        ).select('savedPosts');

        return res.status(200).json({
            saved: !alreadySaved,
            savedPosts: updatedUser.savedPosts.map((id) => String(id)),
        });
    } catch (error) {
        next(error);
    }
};

export const getSavedPosts = async (req, res, next) => {
    try {
        const userId = req.user?.id || req.query.userId;
        if (!userId) {
            return res.status(401).json({ message: 'Authentication required.' });
        }

        const user = await UserModel.findById(userId).select('savedPosts');
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        return res.status(200).json({
            savedPosts: user.savedPosts.map((id) => String(id)),
        });
    } catch (error) {
        next(error);
    }
};

// controllers/post.controller.js
export const clearSavedPosts = async (req, res) => {
  try {
    const userId = req.body?.userId || req.query?.userId || req.user?.id || req.user?._id;
    if (!userId) {
      return res.status(400).json({ message: 'userId is required to clear saved posts.' });
    }

    await UserModel.findByIdAndUpdate(userId, { $set: { savedPosts: [] } });

    return res.status(200).json({
      message: 'Cleared all saved posts.',
      savedPosts: [],
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to clear saved posts.' });
  }
};