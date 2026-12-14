import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import Post from '../Model/PostModel.js';
import Story from '../Model/StoryMdel.js';
import { UserModel } from '../Model/UserModel.js';
import { emitSecurityAudit } from '../Utils/auditQueue.js';
import { createNotification, notifySectorAdmins } from '../Utils/notify.js';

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

const hydratePostsCommentAvatars = async (postsList = []) => {
    const items = Array.isArray(postsList) ? postsList : [postsList];
    const userIdSet = new Set();

    items.forEach((post) => {
        if (!post) return;
        const targets = [post, post.originalPostId && typeof post.originalPostId === 'object' ? post.originalPostId : null].filter(Boolean);
        targets.forEach((target) => {
            if (Array.isArray(target.repostedBy)) {
                target.repostedBy.forEach((rid) => {
                    const idStr = rid ? String(rid) : '';
                    if (idStr && mongoose.isValidObjectId(idStr)) {
                        userIdSet.add(idStr);
                    }
                });
            }
            if (Array.isArray(target.repostEntries)) {
                target.repostEntries.forEach((entry) => {
                    const idStr = entry?.user ? String(entry.user) : '';
                    if (idStr && mongoose.isValidObjectId(idStr)) {
                        userIdSet.add(idStr);
                    }
                });
            }
            if (Array.isArray(target.comments)) {
                target.comments.forEach((comment) => {
                    const uid = comment?.userId ? String(comment.userId) : '';
                    if (uid && mongoose.isValidObjectId(uid)) {
                        userIdSet.add(uid);
                    }
                    if (Array.isArray(comment?.replies)) {
                        comment.replies.forEach((reply) => {
                            const rid = reply?.userId ? String(reply.userId) : '';
                            if (rid && mongoose.isValidObjectId(rid)) {
                                userIdSet.add(rid);
                            }
                        });
                    }
                });
            }
        });
    });

    if (userIdSet.size === 0) return postsList;

    const users = await UserModel.find({ _id: { $in: Array.from(userIdSet) } })
        .select('_id userName name profilepic sector role')
        .lean();
    const userMetaMap = new Map(
        users.map((u) => [
            String(u._id),
            {
                _id: String(u._id),
                name: u.userName || u.name || 'Citizen',
                avatar: u.profilepic || '',
                sector: u.sector || '',
                role: u.role || 'user',
            },
        ])
    );

    items.forEach((post) => {
        if (!post) return;
        const targets = [post, post.originalPostId && typeof post.originalPostId === 'object' ? post.originalPostId : null].filter(Boolean);
        targets.forEach((target) => {
            const entryByUser = new Map();
            if (Array.isArray(target.repostEntries)) {
                target.repostEntries.forEach((entry) => {
                    const uid = entry?.user ? String(entry.user) : '';
                    if (!uid) return;
                    const meta = userMetaMap.get(uid);
                    entryByUser.set(uid, {
                        _id: uid,
                        user: uid,
                        name: meta?.name || entry.name || 'Citizen',
                        avatar: meta?.avatar || entry.avatar || '',
                        sector: meta?.sector || entry.sector || '',
                        role: meta?.role || entry.role || 'user',
                        comment: entry.comment || '',
                        createdAt: entry.createdAt || target.lastActivityAt || target.createdAt,
                    });
                });
            }
            if (Array.isArray(target.repostedBy) && target.repostedBy.length > 0) {
                target.repostedBy.forEach((rid) => {
                    const uid = String(rid);
                    if (!entryByUser.has(uid) && userMetaMap.has(uid)) {
                        const meta = userMetaMap.get(uid);
                        entryByUser.set(uid, {
                            _id: uid,
                            user: uid,
                            name: meta.name,
                            avatar: meta.avatar,
                            sector: meta.sector,
                            role: meta.role,
                            comment: '',
                            createdAt: target.lastActivityAt || target.createdAt,
                        });
                    }
                });
            }
            const mergedReposters = Array.from(entryByUser.values());
            if (mergedReposters.length > 0) {
                target.reposters = mergedReposters;
                target.firstThreeReposters = mergedReposters.slice(0, 3);
                target.lastReposter = mergedReposters[mergedReposters.length - 1];
                target.repostCount = Math.max(Number(target.repostCount || 0), mergedReposters.length);
            } else {
                target.reposters = [];
                target.firstThreeReposters = [];
                target.lastReposter = null;
            }
            if (!Array.isArray(target.comments)) return;
            target.comments.forEach((comment) => {
                const uid = comment?.userId ? String(comment.userId) : '';
                if (uid && userMetaMap.has(uid)) {
                    const meta = userMetaMap.get(uid);
                    if (meta.avatar || !comment.userAvatar) comment.userAvatar = meta.avatar;
                    if (meta.sector && !comment.userSector) comment.userSector = meta.sector;
                }
                if (Array.isArray(comment?.replies)) {
                    comment.replies.forEach((reply) => {
                        const rid = reply?.userId ? String(reply.userId) : '';
                        if (rid && userMetaMap.has(rid)) {
                            const rMeta = userMetaMap.get(rid);
                            if (rMeta.avatar || !reply.userAvatar) reply.userAvatar = rMeta.avatar;
                            if (rMeta.sector && !reply.userSector) reply.userSector = rMeta.sector;
                        }
                    });
                }
            });
        });
    });

    return postsList;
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
        const isSectorStaff = req.user?.role === 'sector_staff';
        const postSector = isSuperAdmin
            ? (req.body.sector || 'Office of the Mayor (Kentiba Office)')
            : (req.user?.sector || req.body.sector || 'Administration');

        const allowDownload =
            req.body.allowDownload === undefined
                ? true
                : req.body.allowDownload === 'true' || req.body.allowDownload === true;

        const wantPinned = !isSectorStaff && (req.body.isPinned === 'true' || req.body.isPinned === true);
        if (wantPinned) {
            const pinnedFilter = isSuperAdmin ? { isPinned: true } : { isPinned: true, sector: postSector };
            const currentPinnedCount = await Post.countDocuments(pinnedFilter);
            if (currentPinnedCount >= 2 && !isSuperAdmin) {
                return res.status(400).json({
                    success: false,
                    message: 'Maximum of 2 pinned notices allowed per sector. Unpin an existing bulletin first.',
                });
            }
        }

        let parsedTextFormatting = {
            align: 'left',
            fontSize: 'base',
            lineSpacing: 'relaxed',
            dropCap: false,
        };
        if (req.body.textFormatting) {
            try {
                const rawFmt =
                    typeof req.body.textFormatting === 'string'
                        ? JSON.parse(req.body.textFormatting)
                        : req.body.textFormatting;
                if (rawFmt && typeof rawFmt === 'object') {
                    if (['left', 'center', 'right', 'justify'].includes(rawFmt.align)) {
                        parsedTextFormatting.align = rawFmt.align;
                    }
                    if (['sm', 'base', 'lg'].includes(rawFmt.fontSize)) {
                        parsedTextFormatting.fontSize = rawFmt.fontSize;
                    }
                    if (['snug', 'relaxed', 'loose'].includes(rawFmt.lineSpacing)) {
                        parsedTextFormatting.lineSpacing = rawFmt.lineSpacing;
                    }
                    parsedTextFormatting.dropCap = Boolean(rawFmt.dropCap);
                }
            } catch {
                // fallback to default textFormatting
            }
        }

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
                role: isSuperAdmin
                    ? 'Mayor Executive Office'
                    : isSectorStaff
                      ? `Staff • ${postSector}`
                      : `${postSector} Manager`,
                avatar: req.user?.profilepic || '',
            },
            category: req.body.category || 'announcement',
            priority: req.body.priority || 'normal',
            isPinned: wantPinned,
            pinnedAt: wantPinned ? new Date() : null,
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
            textFormatting: parsedTextFormatting,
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

        emitSecurityAudit({
            eventType: 'BULLETIN_CUD',
            severity: 'INFO',
            actorId: req.user?.id,
            actorRole: req.user?.role,
            actorSector: postSector,
            targetResource: '/baseApi/PostRouter/create',
            targetId: String(savedPost._id),
            ipAddress: req.ip,
            message: `Bulletin "${savedPost.title}" published under ${postSector}${isSectorStaff ? ` by Staff (${req.user?.userName})` : ''}.`,
            metadata: isSectorStaff
                ? {
                      workerId: req.user?.id,
                      workerName: req.user?.userName || '',
                      parentSectorId: req.user?.sectorId || req.user?.sectorID || '',
                      parentSectorName: postSector,
                  }
                : {},
        });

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
        let query = {
            isRepost: { $ne: true },
        };
        if (req.query.includeArchived !== 'true') {
            query.isArchived = { $ne: true };
        }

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

        const posts = await Post.find(query)
            .populate('originalPostId')
            .sort({ isPinned: -1, pinnedAt: -1, lastActivityAt: -1, createdAt: -1 })
            .lean();
        await hydratePostsCommentAvatars(posts);
        res.status(200).json({ success: true, count: posts.length, posts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 3. Get single post by ID
export const getPostById = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id).populate('originalPostId');
        if (!post) {
            return res.status(404).json({ success: false, message: 'Bulletin not found.' });
        }
        // Increment views count
        post.viewsCount = (post.viewsCount || 0) + 1;
        await post.save();

        const postObj = post.toObject();
        await hydratePostsCommentAvatars(postObj);
        res.status(200).json({ success: true, post: postObj });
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

        // Permission check: Superadmin or Author or Sector Admin of same sector or authorized Staff
        const isSuperAdmin = req.user?.role === 'superadmin' || req.user?.isSuperAdmin === true;
        const actorId = req.user?.id || req.user?._id;
        const isAuthor = Boolean(actorId && post.userId && String(post.userId) === String(actorId));
        const sameSector =
            String(req.user?.sector || '').trim().toLowerCase() ===
            String(post.sector || '').trim().toLowerCase();
        const isSameSectorAdmin = req.user?.role === 'admin' && sameSector;
        const isAuthorizedSameSectorStaff =
            req.user?.role === 'sector_staff' &&
            req.user?.permissions?.canPublishPosts === true &&
            sameSector;

        if (!isSuperAdmin && !isAuthor && !isSameSectorAdmin && !isAuthorizedSameSectorStaff) {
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

        const hasAllowDownload = req.body.allowDownload !== undefined;
        const hasDisableDownload = req.body.disableDownload !== undefined;
        let resolvedAllowDownload = typeof post.allowDownload === 'boolean' ? post.allowDownload : !post.disableDownload;
        let resolvedDisableDownload = typeof post.disableDownload === 'boolean' ? post.disableDownload : !resolvedAllowDownload;
        if (hasAllowDownload) {
            resolvedAllowDownload = req.body.allowDownload === true || req.body.allowDownload === 'true';
            resolvedDisableDownload = !resolvedAllowDownload;
        } else if (hasDisableDownload) {
            resolvedDisableDownload = req.body.disableDownload === true || req.body.disableDownload === 'true';
            resolvedAllowDownload = !resolvedDisableDownload;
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
            allowDownload: resolvedAllowDownload,
            disableDownload: resolvedDisableDownload,
            watermarkEnabled:
                req.body.enableWatermark !== undefined
                    ? req.body.enableWatermark === 'true' || req.body.enableWatermark === true
                    : post.watermarkEnabled,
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
        const isAuthorizedSameSectorStaff =
            req.user?.role === 'sector_staff' &&
            req.user?.permissions?.canPublishPosts === true &&
            req.user?.sector === post.sector;

        if (!isSuperAdmin && !isAuthor && !isSameSectorAdmin && !isAuthorizedSameSectorStaff) {
            return res.status(403).json({
                success: false,
                message: 'Access denied: You are not authorized to delete this bulletin.',
            });
        }

        await Post.findByIdAndDelete(req.params.id);

        if (post.isRepost && post.originalPostId) {
            const rootPost = await Post.findById(post.originalPostId);
            if (rootPost) {
                rootPost.repostedBy = (rootPost.repostedBy || []).filter(
                    (id) => String(id) !== String(post.userId)
                );
                const remainingReposts = await Post.countDocuments({
                    isRepost: true,
                    originalPostId: rootPost._id,
                });
                rootPost.repostCount = Math.max(remainingReposts, rootPost.repostedBy.length);
                await rootPost.save();
            }
        } else {
            await Post.deleteMany({ isRepost: true, originalPostId: post._id });
        }

        if (post.mediaUrl && post.mediaUrl.startsWith('/uploads/')) {
            const relativePath = post.mediaUrl.slice(1);
            const filePath = path.join(path.resolve(), relativePath);
            void fs.promises.unlink(filePath).catch(() => {});
        }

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

// 8b. Share Post Directly With Another User (Notification)
export const sharePostWithUser = async (req, res) => {
    try {
        const senderId = String(req.user?.id || '');
        const recipientId = String(req.body?.recipientId || '').trim();
        if (!senderId) {
            return res.status(401).json({ success: false, message: 'Please sign in to share with a user.' });
        }
        if (!recipientId || !mongoose.isValidObjectId(recipientId)) {
            return res.status(400).json({ success: false, message: 'Valid recipient user is required.' });
        }

        const [post, senderUser, recipientUser] = await Promise.all([
            Post.findById(req.params.postId),
            UserModel.findById(senderId).select('userName').lean(),
            UserModel.findById(recipientId).select('_id userName').lean(),
        ]);

        if (!post) return res.status(404).json({ success: false, message: 'Bulletin not found.' });
        if (!recipientUser) return res.status(404).json({ success: false, message: 'Recipient user not found.' });

        const actorName = senderUser?.userName || req.user?.userName || 'Citizen User';
        const customNote = typeof req.body?.note === 'string' ? req.body.note.trim() : '';
        post.sharesCount = (post.sharesCount || 0) + 1;
        await post.save();

        await createNotification({
            recipientId: recipientUser._id,
            type: 'POST_REPOST',
            title: `${actorName} shared a bulletin with you`,
            message: customNote ? `${customNote} — "${post.title}"` : post.title,
            referenceId: String(post._id),
            referenceUrl: `/?post=${post._id}`,
            actorName,
        });

        return res.status(200).json({
            success: true,
            sharesCount: post.sharesCount,
            message: `Bulletin shared with ${recipientUser.userName}.`,
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

// 9. Add Comment
export const addComment = async (req, res) => {
    try {
        const { userId, userName, userRole, userSector, userAvatar, text } = req.body;
        if (!text || !text.trim()) {
            return res.status(400).json({ message: 'Comment text cannot be empty.' });
        }

        const post = await Post.findById(req.params.postId);
        if (!post) return res.status(404).json({ message: 'Bulletin not found.' });

        let resolvedAvatar = typeof userAvatar === 'string' ? userAvatar.trim() : '';
        let resolvedSector = typeof userSector === 'string' ? userSector.trim() : '';
        if ((!resolvedAvatar || !resolvedSector) && userId && mongoose.isValidObjectId(userId)) {
            const commenter = await UserModel.findById(userId).select('profilepic sector').lean();
            if (!resolvedAvatar && commenter?.profilepic) resolvedAvatar = commenter.profilepic;
            if (!resolvedSector && commenter?.sector) resolvedSector = commenter.sector;
        }

        const newComment = {
            userId: userId || 'anonymous',
            userName: userName || 'Citizen User',
            userRole: userRole || 'user',
            userSector: resolvedSector,
            userAvatar: resolvedAvatar,
            text: text.trim(),
        };

        post.comments.push(newComment);
        await post.save();

        // Trigger In-App Notification for comment on a sector announcement
        const commentActorId = userId && mongoose.isValidObjectId(userId) ? String(userId) : '';
        if (post.userId && mongoose.isValidObjectId(post.userId) && String(post.userId) !== commentActorId) {
            await createNotification({
                recipientId: post.userId,
                type: 'POST_COMMENT',
                title: `New Comment on "${post.title}"`,
                message: `${newComment.userName}: "${newComment.text.slice(0, 90)}"`,
                referenceId: String(post._id),
                referenceUrl: `/?post=${post._id}`,
                actorName: newComment.userName,
            });
        }
        await notifySectorAdmins({
            sectorName: post.sector,
            excludeUserId: commentActorId || null,
            type: 'POST_COMMENT',
            title: `Citizen Comment • ${post.sector}`,
            message: `${newComment.userName} commented on "${post.title}".`,
            referenceId: String(post._id),
            referenceUrl: `/?post=${post._id}`,
            actorName: newComment.userName,
        });

        const commentsList = post.comments.map((c) => c.toObject());
        await hydratePostsCommentAvatars({ comments: commentsList });
        return res.status(201).json({ success: true, comments: commentsList });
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
        if (!Array.isArray(comment.dislikes)) {
            comment.dislikes = [];
        }

        const userIdStr = String(userId);
        const existingIndex = comment.likes.findIndex((id) => String(id) === userIdStr);

        if (existingIndex === -1) {
            comment.likes.push(userId);
            comment.dislikes = comment.dislikes.filter((id) => String(id) !== userIdStr);
        } else {
            comment.likes.splice(existingIndex, 1);
        }

        await post.save();
        const commentsList = post.comments.map((c) => c.toObject());
        await hydratePostsCommentAvatars({ comments: commentsList });
        return res.status(200).json({ comments: commentsList });
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Server error' });
    }
};

export const dislikeComment = async (req, res) => {
    try {
        const { postId, commentId } = req.params;
        const userId = req.user?._id || req.body.userId;

        if (!userId) {
            return res.status(401).json({ message: 'Sign in required to dislike comments.' });
        }

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found.' });
        }

        const comment = post.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ message: 'Comment not found.' });
        }

        if (!Array.isArray(comment.dislikes)) {
            comment.dislikes = [];
        }
        if (!Array.isArray(comment.likes)) {
            comment.likes = [];
        }

        const userIdStr = String(userId);
        const existingIndex = comment.dislikes.findIndex((id) => String(id) === userIdStr);

        if (existingIndex === -1) {
            comment.dislikes.push(userId);
            comment.likes = comment.likes.filter((id) => String(id) !== userIdStr);
        } else {
            comment.dislikes.splice(existingIndex, 1);
        }

        await post.save();
        const commentsList = post.comments.map((c) => c.toObject());
        await hydratePostsCommentAvatars({ comments: commentsList });
        return res.status(200).json({ comments: commentsList });
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Server error' });
    }
};

// 9b. Reply to Comment
export const replyToComment = async (req, res) => {
    try {
        const { postId, commentId } = req.params;
        const { userId, userName, userRole, userSector, userAvatar, text } = req.body;
        const actorId = userId || req.user?._id || req.user?.id;

        if (!actorId) {
            return res.status(401).json({ message: 'Please sign in to reply to a comment.' });
        }
        if (!text || !text.trim()) {
            return res.status(400).json({ message: 'Reply text cannot be empty.' });
        }

        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ message: 'Bulletin not found.' });

        const comment = post.comments.id(commentId);
        if (!comment) return res.status(404).json({ message: 'Comment not found.' });

        let resolvedAvatar = typeof userAvatar === 'string' ? userAvatar.trim() : '';
        let resolvedSector = typeof userSector === 'string' ? userSector.trim() : '';
        let resolvedName = userName || req.user?.userName || 'Citizen User';
        let resolvedRole = userRole || req.user?.role || 'user';

        if (mongoose.isValidObjectId(String(actorId))) {
            const replier = await UserModel.findById(actorId)
                .select('userName role profilepic sector')
                .lean();
            if (replier) {
                if (!resolvedAvatar && replier.profilepic) resolvedAvatar = replier.profilepic;
                if (!resolvedSector && replier.sector) resolvedSector = replier.sector;
                if (!userName && replier.userName) resolvedName = replier.userName;
                if (!userRole && replier.role) resolvedRole = replier.role;
            }
        }

        if (!Array.isArray(comment.replies)) comment.replies = [];
        comment.replies.push({
            userId: actorId,
            userName: resolvedName,
            userRole: resolvedRole,
            userSector: resolvedSector,
            userAvatar: resolvedAvatar,
            text: text.trim(),
        });

        await post.save();

        // Notify the original commenter when someone (e.g. Sector Admin) replies
        const commentOwnerId = comment.userId ? String(comment.userId) : '';
        if (commentOwnerId && mongoose.isValidObjectId(commentOwnerId) && commentOwnerId !== String(actorId)) {
            await createNotification({
                recipientId: commentOwnerId,
                type: 'POST_COMMENT',
                title: `${resolvedName}${resolvedSector ? ` (${resolvedSector})` : ''} replied to your comment`,
                message: text.trim().slice(0, 120),
                referenceId: String(post._id),
                referenceUrl: `/?post=${post._id}`,
                actorName: resolvedName,
            });
        }

        const commentsList = post.comments.map((c) => c.toObject());
        await hydratePostsCommentAvatars({ comments: commentsList });
        return res.status(201).json({ success: true, comments: commentsList });
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Server error' });
    }
};

export const likeReply = async (req, res) => {
    try {
        const { postId, commentId, replyId } = req.params;
        const userId = req.user?._id || req.body.userId;
        if (!userId) return res.status(401).json({ message: 'Sign in required.' });

        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ message: 'Post not found.' });
        const comment = post.comments.id(commentId);
        if (!comment) return res.status(404).json({ message: 'Comment not found.' });
        const reply = comment.replies?.id(replyId);
        if (!reply) return res.status(404).json({ message: 'Reply not found.' });

        if (!Array.isArray(reply.likes)) reply.likes = [];
        if (!Array.isArray(reply.dislikes)) reply.dislikes = [];
        const uidStr = String(userId);
        const idx = reply.likes.findIndex((id) => String(id) === uidStr);
        if (idx === -1) {
            reply.likes.push(userId);
            reply.dislikes = reply.dislikes.filter((id) => String(id) !== uidStr);
        } else {
            reply.likes.splice(idx, 1);
        }

        await post.save();
        const commentsList = post.comments.map((c) => c.toObject());
        await hydratePostsCommentAvatars({ comments: commentsList });
        return res.status(200).json({ comments: commentsList });
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Server error' });
    }
};

export const dislikeReply = async (req, res) => {
    try {
        const { postId, commentId, replyId } = req.params;
        const userId = req.user?._id || req.body.userId;
        if (!userId) return res.status(401).json({ message: 'Sign in required.' });

        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ message: 'Post not found.' });
        const comment = post.comments.id(commentId);
        if (!comment) return res.status(404).json({ message: 'Comment not found.' });
        const reply = comment.replies?.id(replyId);
        if (!reply) return res.status(404).json({ message: 'Reply not found.' });

        if (!Array.isArray(reply.dislikes)) reply.dislikes = [];
        if (!Array.isArray(reply.likes)) reply.likes = [];
        const uidStr = String(userId);
        const idx = reply.dislikes.findIndex((id) => String(id) === uidStr);
        if (idx === -1) {
            reply.dislikes.push(userId);
            reply.likes = reply.likes.filter((id) => String(id) !== uidStr);
        } else {
            reply.dislikes.splice(idx, 1);
        }

        await post.save();
        const commentsList = post.comments.map((c) => c.toObject());
        await hydratePostsCommentAvatars({ comments: commentsList });
        return res.status(200).json({ comments: commentsList });
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Server error' });
    }
};

const canModerateCommentOrReply = (req, post, targetOwnerId) => {
    const actorId = req.user?.id || req.user?._id;
    if (!actorId) return false;
    const isAuthor = Boolean(targetOwnerId && String(targetOwnerId) === String(actorId));
    const isPostOwner = Boolean(post?.userId && String(post.userId) === String(actorId));
    const isSuperAdmin = req.user?.role === 'superadmin';
    const sameSector =
        String(req.user?.sector || '').trim().toLowerCase() ===
        String(post?.sector || '').trim().toLowerCase();
    const isSectorAdmin = req.user?.role === 'admin' && sameSector;
    const isSectorPublisher =
        req.user?.role === 'sector_staff' &&
        req.user?.permissions?.canPublishPosts === true &&
        sameSector;
    return isAuthor || isPostOwner || isSuperAdmin || isSectorAdmin || isSectorPublisher;
};

export const deleteReply = async (req, res) => {
    try {
        const { postId, commentId, replyId } = req.params;
        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ message: 'Bulletin not found.' });
        const comment = post.comments.id(commentId);
        if (!comment) return res.status(404).json({ message: 'Comment not found.' });
        const reply = comment.replies?.id(replyId);
        if (!reply) return res.status(404).json({ message: 'Reply not found.' });

        if (!canModerateCommentOrReply(req, post, reply.userId)) {
            return res.status(403).json({ message: 'Unauthorized to delete this reply.' });
        }

        reply.deleteOne();
        await post.save();
        const commentsList = post.comments.map((c) => c.toObject());
        await hydratePostsCommentAvatars({ comments: commentsList });
        return res.status(200).json({ success: true, comments: commentsList });
    } catch (err) {
        return res.status(500).json({ message: err.message });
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

        if (!canModerateCommentOrReply(req, post, comment.userId)) {
            return res.status(403).json({ message: 'Unauthorized to delete this comment.' });
        }

        comment.deleteOne();
        await post.save();
        const commentsList = post.comments.map((c) => c.toObject());
        await hydratePostsCommentAvatars({ comments: commentsList });

        return res.status(200).json({ success: true, comments: commentsList });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// 11. Get All Active Stories
export const getAllStories = async (req, res) => {
    try {
        const stories = await Story.find().sort({ createdAt: -1 }).lean();
        return res.status(200).json({ stories });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// 12. Create or Replace Story (Supports Multiple Images/Videos)
export const createStory = async (req, res) => {
    try {
        const { userId, title, sector, badge, themeColor, content } = req.body;
        if (!title || !content) {
            return res.status(400).json({ message: 'Title and content are required.' });
        }

        const safeTheme = ['crimson', 'indigo', 'emerald', 'amber', 'slate'].includes(themeColor)
            ? themeColor
            : 'indigo';

        let safeFormatting = { align: 'left', fontSize: 'base' };
        if (req.body.textFormatting) {
            try {
                const parsed =
                    typeof req.body.textFormatting === 'string'
                        ? JSON.parse(req.body.textFormatting)
                        : req.body.textFormatting;
                if (parsed && typeof parsed === 'object') {
                    if (['left', 'center', 'right', 'justify'].includes(parsed.align)) {
                        safeFormatting.align = parsed.align;
                    }
                    if (['sm', 'base', 'lg'].includes(parsed.fontSize)) {
                        safeFormatting.fontSize = parsed.fontSize;
                    }
                }
            } catch {
                // ignore malformed formatting
            }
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
            themeColor: safeTheme,
            textFormatting: safeFormatting,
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

        await Story.findByIdAndDelete(storyId);

        filesToDelete.forEach((url) => {
            if (url && url.startsWith('/uploads/')) {
                const relativePath = url.slice(1);
                const filePath = path.resolve(relativePath);
                void fs.promises.unlink(filePath).catch(() => {});
            }
        });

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
        const stories = await Story.find().sort({ createdAt: -1 }).lean();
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

/**
 * Pure helper to prevent infinite repost nesting: resolves the root original post ID.
 */
export async function resolveRootOriginalPost(targetPost) {
    if (!targetPost) return null;
    if (targetPost.isRepost && targetPost.originalPostId) {
        const refId = targetPost.originalPostId?._id || targetPost.originalPostId;
        const root = await Post.findById(refId);
        if (root) return root;
    }
    return targetPost;
}

/**
 * POST /api/posts/:id/repost (and /baseApi/PostRouter/repost/:id)
 * Universal Post Reposting / Sharing Engine with anti-nesting & duplicate repost guard.
 */
export const repostPost = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required to repost bulletins.',
            });
        }

        if (req.user?.role === 'sector_staff' && req.user?.permissions?.canRepost !== true) {
            return res.status(403).json({
                success: false,
                message: 'Access denied: Reposting permission (canRepost) is disabled for your staff account.',
            });
        }

        const postId = req.params.id || req.params.postId;
        const targetPost = await Post.findById(postId);
        if (!targetPost) {
            return res.status(404).json({ success: false, message: 'Original bulletin not found.' });
        }

        // Anti-nesting rule: always follow chain to the root original post
        const rootPost = await resolveRootOriginalPost(targetPost);
        if (!rootPost) {
            return res.status(404).json({ success: false, message: 'Root bulletin is no longer available.' });
        }

        const alreadyInArray = Array.isArray(rootPost.repostedBy)
            ? rootPost.repostedBy.some((id) => String(id) === String(userId))
            : false;

        const alreadyInEntries = Array.isArray(rootPost.repostEntries)
            ? rootPost.repostEntries.some((entry) => String(entry?.user) === String(userId))
            : false;

        if (alreadyInArray || alreadyInEntries) {
            if (req.body?.toggle === true) {
                rootPost.repostedBy = (rootPost.repostedBy || []).filter(
                    (id) => String(id) !== String(userId)
                );
                rootPost.repostEntries = (rootPost.repostEntries || []).filter(
                    (entry) => String(entry?.user) !== String(userId)
                );
                rootPost.repostCount = Math.max(
                    rootPost.repostEntries.length,
                    rootPost.repostedBy.length
                );
                await rootPost.save();
                await Post.deleteMany({
                    isRepost: true,
                    originalPostId: rootPost._id,
                    userId: String(userId),
                });
                const hydrated = rootPost.toObject ? rootPost.toObject() : rootPost;
                await hydratePostsCommentAvatars(hydrated);
                return res.status(200).json({
                    success: true,
                    removed: true,
                    message: 'Repost removed.',
                    rootPostId: String(rootPost._id),
                    repostCount: hydrated.repostCount,
                    post: hydrated,
                });
            }
            return res.status(409).json({
                success: false,
                message: 'You have already reposted this bulletin.',
            });
        }

        const repostNote = String(req.body?.repostNote || req.body?.note || '')
            .trim()
            .slice(0, 500);

        const isStaff = req.user?.role === 'sector_staff';
        const isSectorAdmin = req.user?.role === 'admin';
        const isSuperAdmin = req.user?.role === 'superadmin';
        const reposterSector = req.user?.sector || '';

        const attributionLabel = isSectorAdmin && reposterSector
            ? reposterSector
            : isSuperAdmin
              ? (req.user?.userName || 'Kentiba Office')
              : isStaff && reposterSector
                ? `${req.user?.userName || 'Sector Worker'} (${reposterSector})`
                : req.user?.userName || 'Verified Citizen';

        const now = new Date();
        const nextEntry = {
            user: userId,
            name: req.user?.userName || attributionLabel,
            avatar: req.user?.profilepic || '',
            sector: reposterSector,
            role: req.user?.role || 'user',
            comment: repostNote,
            createdAt: now,
        };

        const updatedRoot = await Post.findByIdAndUpdate(
            rootPost._id,
            {
                $addToSet: { repostedBy: userId },
                $push: { repostEntries: nextEntry },
                $set: { lastActivityAt: now },
            },
            { returnDocument: 'after' }
        );

        if (updatedRoot) {
            updatedRoot.repostCount = Math.max(
                updatedRoot.repostEntries?.length || 0,
                updatedRoot.repostedBy?.length || 0
            );
            await updatedRoot.save();
        }

        const hydratedRoot = updatedRoot?.toObject ? updatedRoot.toObject() : updatedRoot || rootPost;
        await hydratePostsCommentAvatars(hydratedRoot);

        emitSecurityAudit({
            eventType: 'POST_REPOSTED',
            severity: 'INFO',
            actorId: String(userId),
            actorRole: req.user?.role,
            actorSector: reposterSector || rootPost.sector,
            targetResource: `/api/posts/${postId}/repost`,
            targetId: String(rootPost._id),
            ipAddress: req.ip,
            message: `${attributionLabel} reposted "${rootPost.title}" (${rootPost.sector}).`,
            metadata: isStaff
                ? {
                      workerId: String(userId),
                      workerName: req.user?.userName || '',
                      parentSectorId: req.user?.sectorId || req.user?.sectorID || '',
                      parentSectorName: reposterSector,
                      rootPostId: String(rootPost._id),
                  }
                : { rootPostId: String(rootPost._id) },
        });

        // Notify original author & sector admins in background without blocking HTTP response
        if (
            rootPost.userId &&
            mongoose.isValidObjectId(rootPost.userId) &&
            String(rootPost.userId) !== String(userId)
        ) {
            void createNotification({
                recipientId: rootPost.userId,
                type: 'POST_REPOST',
                title: `Bulletin Reposted • ${rootPost.sector}`,
                message: `${attributionLabel} reposted "${rootPost.title}".`,
                referenceId: String(rootPost._id),
                referenceUrl: `/?post=${rootPost._id}`,
                actorName: attributionLabel,
            });
        }
        void notifySectorAdmins({
            sectorName: rootPost.sector,
            excludeUserId: String(userId),
            type: 'POST_REPOST',
            title: `Bulletin Reposted • ${rootPost.sector}`,
            message: `${attributionLabel} shared "${rootPost.title}" to their timeline.`,
            referenceId: String(rootPost._id),
            referenceUrl: `/?post=${rootPost._id}`,
            actorName: attributionLabel,
        });

        return res.status(201).json({
            success: true,
            message: 'Bulletin reposted successfully.',
            post: hydratedRoot,
            rootPostId: String(rootPost._id),
            repostCount: hydratedRoot?.repostCount ?? 1,
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

/**
 * DELETE /api/posts/:id/repost (and /baseApi/PostRouter/repost/:id)
 * Removes the caller's (or admin-moderated) repost and syncs rootPost.repostCount & repostedBy.
 */
export const deleteRepost = async (req, res) => {
    try {
        const actorId = req.user?.id || req.user?._id;
        if (!actorId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required to remove repost.',
            });
        }

        const targetId = req.params.id || req.params.postId;
        const targetPost = await Post.findById(targetId);

        let repostDoc = null;
        let rootId = null;

        if (targetPost && targetPost.isRepost) {
            repostDoc = targetPost;
            rootId = targetPost.originalPostId;
        } else if (targetPost) {
            rootId = targetPost._id;
            repostDoc = await Post.findOne({
                isRepost: true,
                originalPostId: rootId,
                userId: String(actorId),
            });
        } else {
            rootId = targetId;
        }

        if (repostDoc) {
            const isReposter =
                String(repostDoc.userId || '') === String(actorId) ||
                String(repostDoc.reposter?.userId || '') === String(actorId);
            const isSuperAdmin = req.user?.role === 'superadmin';
            const sameSector =
                String(req.user?.sector || '').trim().toLowerCase() ===
                String(repostDoc.sector || '').trim().toLowerCase();
            const isSectorAdmin = req.user?.role === 'admin' && sameSector;

            if (!isReposter && !isSuperAdmin && !isSectorAdmin) {
                return res.status(403).json({
                    success: false,
                    message: 'Unauthorized to remove this repost.',
                });
            }

            await Post.findByIdAndDelete(repostDoc._id);
        }

        const ownerToPull = String(repostDoc?.userId || actorId);
        let updatedRoot = null;
        if (rootId && mongoose.isValidObjectId(String(rootId))) {
            const rootPost = await Post.findById(rootId);
            if (rootPost) {
                rootPost.repostedBy = (rootPost.repostedBy || []).filter(
                    (id) => String(id) !== ownerToPull
                );
                rootPost.repostEntries = (rootPost.repostEntries || []).filter(
                    (entry) => String(entry?.user) !== ownerToPull
                );
                const remainingReposts = await Post.countDocuments({
                    isRepost: true,
                    originalPostId: rootPost._id,
                });
                rootPost.repostCount = Math.max(
                    remainingReposts,
                    rootPost.repostEntries.length,
                    rootPost.repostedBy.length
                );
                updatedRoot = await rootPost.save();
            }
        }

        if (!repostDoc && !updatedRoot) {
            return res.status(404).json({ success: false, message: 'Repost not found.' });
        }

        emitSecurityAudit({
            eventType: 'POST_REPOST_DELETED',
            severity: 'INFO',
            actorId: String(actorId),
            actorRole: req.user?.role,
            actorSector: req.user?.sector || repostDoc?.sector || '',
            targetResource: `/api/posts/${targetId}/repost`,
            targetId: String(repostDoc?._id || rootId || targetId),
            ipAddress: req.ip,
            message: `Repost removed by ${req.user?.userName || actorId}.`,
        });

        return res.status(200).json({
            success: true,
            message: 'Repost removed from timeline.',
            deletedRepostId: repostDoc ? String(repostDoc._id) : null,
            rootPostId: rootId ? String(rootId) : null,
            repostCount: updatedRoot?.repostCount ?? 0,
            repostedBy: updatedRoot?.repostedBy ?? [],
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

/**
 * PATCH /api/posts/:id/pin (and /baseApi/PostRouter/pin/:id)
 * Pins or unpins critical municipal alerts (Sector Admins & Super Admins only; max 2 per sector).
 */
export const togglePinPost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ success: false, message: 'Bulletin not found.' });
        }

        const isSuperAdmin = req.user?.role === 'superadmin';
        const isSectorAdmin = req.user?.role === 'admin';
        if (!isSuperAdmin && !isSectorAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Only Sector Administrators or Super Admin can pin notices.',
            });
        }

        if (
            isSectorAdmin &&
            String(post.sector || '').trim().toLowerCase() !==
                String(req.user?.sector || '').trim().toLowerCase()
        ) {
            return res.status(403).json({
                success: false,
                message: 'You can only pin bulletins belonging to your assigned sector.',
            });
        }

        const nextPinned =
            typeof req.body?.isPinned === 'boolean' ? req.body.isPinned : !post.isPinned;

        if (nextPinned) {
            const pinnedScope = isSuperAdmin
                ? { isPinned: true, _id: { $ne: post._id } }
                : { isPinned: true, sector: post.sector, _id: { $ne: post._id } };
            const currentPinnedCount = await Post.countDocuments(pinnedScope);
            const cap = isSuperAdmin ? 2 : 2;
            if (currentPinnedCount >= cap) {
                return res.status(400).json({
                    success: false,
                    message: `Maximum ${cap} pinned notices active. Please unpin an existing notice before pinning a new alert.`,
                });
            }
        }

        post.isPinned = nextPinned;
        post.pinnedAt = nextPinned ? new Date() : null;
        await post.save();

        emitSecurityAudit({
            eventType: 'POST_PINNED',
            severity: 'INFO',
            actorId: req.user?.id,
            actorRole: req.user?.role,
            actorSector: post.sector,
            targetResource: `/api/posts/${post._id}/pin`,
            targetId: String(post._id),
            ipAddress: req.ip,
            message: `${nextPinned ? 'Pinned' : 'Unpinned'} urgent notice "${post.title}" (${post.sector}).`,
        });

        return res.status(200).json({
            success: true,
            message: nextPinned ? 'Notice pinned to top of municipal feed.' : 'Notice unpinned.',
            post,
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

/**
 * PATCH /api/posts/:id/archive (and /baseApi/PostRouter/:id/archive)
 * Archives or restores an official bulletin while preserving it for institutional records.
 */
export const toggleArchivePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ success: false, message: 'Bulletin not found.' });
        }

        const nextArchived =
            typeof req.body?.isArchived === 'boolean' ? req.body.isArchived : !post.isArchived;

        post.isArchived = nextArchived;
        post.archivedAt = nextArchived ? new Date() : null;
        if (nextArchived) {
            post.isPinned = false;
            post.pinnedAt = null;
        }
        await post.save();

        return res.status(200).json({
            success: true,
            message: nextArchived ? 'Bulletin moved to Official Archive.' : 'Bulletin restored to active feed.',
            post,
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

/**
 * GET /api/posts/activity/me (and /baseApi/PostRouter/activity/me)
 * Returns the authenticated user's authored posts, saved bulletins, reposts, likes, and sector archive.
 */
export const getUserActivity = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Authentication required.' });
        }
        const userIdStr = String(userId);
        const userDoc = await UserModel.findById(userId).select('savedPosts role sector').lean();
        const savedIds = Array.isArray(userDoc?.savedPosts) ? userDoc.savedPosts : [];

        const isSuperAdmin = req.user?.role === 'superadmin';
        const isSectorAdmin = req.user?.role === 'admin';
        const userSector = req.user?.sector || userDoc?.sector || '';

        const archiveFilter = isSuperAdmin
            ? { isArchived: true, isRepost: { $ne: true } }
            : isSectorAdmin && userSector
                ? { isArchived: true, isRepost: { $ne: true }, sector: userSector }
                : null;

        const [myPosts, savedPosts, repostedPosts, likedPosts, archivedPosts] = await Promise.all([
            Post.find({ userId: userIdStr, isRepost: { $ne: true }, isArchived: { $ne: true } })
                .sort({ createdAt: -1 })
                .lean(),
            savedIds.length > 0
                ? Post.find({ _id: { $in: savedIds }, isRepost: { $ne: true } }).sort({ createdAt: -1 }).lean()
                : Promise.resolve([]),
            Post.find({
                isRepost: { $ne: true },
                $or: [{ repostedBy: userId }, { 'repostEntries.user': userId }],
            })
                .sort({ lastActivityAt: -1, createdAt: -1 })
                .lean(),
            Post.find({ likes: userIdStr, isRepost: { $ne: true } })
                .sort({ createdAt: -1 })
                .lean(),
            archiveFilter ? Post.find(archiveFilter).sort({ archivedAt: -1, createdAt: -1 }).lean() : Promise.resolve([]),
        ]);

        await hydratePostsCommentAvatars([...myPosts, ...savedPosts, ...repostedPosts, ...likedPosts, ...archivedPosts]);

        return res.status(200).json({
            success: true,
            posts: myPosts,
            saved: savedPosts,
            reposts: repostedPosts,
            likes: likedPosts,
            archived: archivedPosts,
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};