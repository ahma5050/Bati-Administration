import express from 'express';
import { upload } from '../Middleware/upload.js';
import {
    addComment,
    clearSavedPosts,
    createPost,
    createStory,
    deleteComment,
    deletePost,
    deleteReply,
    deleteRepost,
    deleteStory,
    dislikeComment,
    dislikePost,
    dislikeReply,
    getAllPosts,
    getAllStories,
    getPostById,
    getSavedPosts,
    getStoryStats,
    getUserActivity,
    likeComment,
    likePost,
    likeReply,
    likeStory,
    replyToComment,
    repostPost,
    sharePost,
    sharePostWithUser,
    toggleArchivePost,
    togglePinPost,
    toggleSavePost,
    updatePost,
    viewStory
} from '../Controller/PostController.js';
import { verifyToken } from '../Utils/veriyUser.js';
import { requireRole } from '../Middleware/rbacMiddleware.js';
import Post from '../Model/PostModel.js';
import { ticketAndRepostRateLimiter } from '../config/security.js';

const resolvePostSector = async (req) => {
    const post = await Post.findById(req.params.id).select('sector');
    return post ? { sector: post.sector } : null;
};

const postrouter = express.Router();

// Public bulletin discovery
postrouter.get('/getall', getAllPosts);
postrouter.get('/getpost/:id', getPostById);

// Admin / Superadmin / Permitted Sector Staff bulletin authoring with RBAC & sector isolation
postrouter.post(
    '/create',
    verifyToken,
    requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN', 'SECTOR_STAFF'], {
        requiredPermission: 'canPublishPosts',
    }),
    upload.array('media', 10),
    createPost
);
postrouter.put(
    '/update/:id',
    verifyToken,
    requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN', 'SECTOR_STAFF'], {
        requiredPermission: 'canPublishPosts',
        resolveResourceSector: resolvePostSector,
    }),
    upload.single('media'),
    updatePost
);
postrouter.delete(
    '/delete/:id',
    verifyToken,
    requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN', 'SECTOR_STAFF'], {
        requiredPermission: 'canPublishPosts',
        resolveResourceSector: resolvePostSector,
    }),
    deletePost
);

// Universal Repost & Pinning endpoints
postrouter.post('/:id/repost', ticketAndRepostRateLimiter, verifyToken, repostPost);
postrouter.post('/repost/:id', verifyToken, repostPost);
postrouter.delete('/:id/repost', verifyToken, deleteRepost);
postrouter.delete('/repost/:id', verifyToken, deleteRepost);
postrouter.patch(
    '/:id/pin',
    verifyToken,
    requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN'], { resolveResourceSector: resolvePostSector }),
    togglePinPost
);
postrouter.patch(
    '/pin/:id',
    verifyToken,
    requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN'], { resolveResourceSector: resolvePostSector }),
    togglePinPost
);

// Citizen engagement endpoints
postrouter.put('/like/:postId', likePost);
postrouter.put('/dislike/:postId', dislikePost);
postrouter.put('/share/:postId', sharePost);
postrouter.post('/share-user/:postId', verifyToken, sharePostWithUser);
postrouter.post('/:postId/share-to-user', verifyToken, sharePostWithUser);
postrouter.post('/comment/:postId', addComment);
postrouter.delete('/comment/:postId/:commentId', verifyToken, deleteComment);
postrouter.put('/comment/like/:postId/:commentId', likeComment);
postrouter.put('/comment/dislike/:postId/:commentId', dislikeComment);
postrouter.post('/comment/reply/:postId/:commentId', replyToComment);
postrouter.put('/comment/reply/like/:postId/:commentId/:replyId', likeReply);
postrouter.put('/comment/reply/dislike/:postId/:commentId/:replyId', dislikeReply);
postrouter.delete('/comment/reply/:postId/:commentId/:replyId', verifyToken, deleteReply);

// Stories endpoints (Admin & Super Admin & permitted Sector Staff can post/manage stories)
postrouter.get('/stories/getall', getAllStories);
postrouter.delete(
    '/stories/delete/:storyId',
    verifyToken,
    requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN', 'SECTOR_STAFF'], {
        requiredPermission: 'canPublishPosts',
        enforceSectorMatch: false,
    }),
    deleteStory
);
postrouter.post(
    '/stories/create',
    verifyToken,
    requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN', 'SECTOR_STAFF'], {
        requiredPermission: 'canPublishPosts',
    }),
    upload.array('media', 10),
    createStory
); // Supports up to 10 images/videos
postrouter.put('/stories/like/:storyId', likeStory);
postrouter.put('/stories/view/:storyId', viewStory);
postrouter.get(
    '/stories/stats',
    verifyToken,
    requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN', 'SECTOR_STAFF'], {
        enforceSectorMatch: false,
    }),
    getStoryStats
);
postrouter.get('/saved', getSavedPosts);
postrouter.get('/activity/me', verifyToken, getUserActivity);
postrouter.put('/save/:postId', toggleSavePost);
postrouter.patch(
    '/:id/archive',
    verifyToken,
    requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN'], { resolveResourceSector: resolvePostSector }),
    toggleArchivePost
);
postrouter.delete('/saved/clear', verifyToken, clearSavedPosts);

export default postrouter;
