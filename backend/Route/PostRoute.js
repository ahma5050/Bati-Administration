import express from 'express';
import { upload } from '../Middleware/upload.js';
import {
    addComment,
    clearSavedPosts,
    createPost,
    createStory,
    deleteComment,
    deletePost,
    deleteStory,
    dislikePost,
    getAllPosts,
    getAllStories,
    getPostById,
    getSavedPosts,
    getStoryStats,
    likeComment,
    likePost,
    likeStory,
    sharePost,
    toggleSavePost,
    updatePost,
    viewStory
} from '../Controller/PostController.js';
import { verifyToken } from '../Utils/veriyUser.js';
import { requireRole } from '../Middleware/rbacMiddleware.js';
import Post from '../Model/PostModel.js';

const resolvePostSector = async (req) => {
    const post = await Post.findById(req.params.id).select('sector');
    return post ? { sector: post.sector } : null;
};

const postrouter = express.Router();

// Public bulletin discovery
postrouter.get('/getall', getAllPosts);
postrouter.get('/getpost/:id', getPostById);

// Admin / Superadmin bulletin authoring with RBAC & sector isolation
postrouter.post('/create', verifyToken, requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN']), upload.array('media', 10), createPost);
postrouter.put('/update/:id', verifyToken, requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN'], { resolveResourceSector: resolvePostSector }), upload.single('media'), updatePost);
postrouter.delete('/delete/:id', verifyToken, requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN'], { resolveResourceSector: resolvePostSector }), deletePost);

// Citizen engagement endpoints
postrouter.put('/like/:postId', likePost);
postrouter.put('/dislike/:postId', dislikePost);
postrouter.put('/share/:postId', sharePost);
postrouter.post('/comment/:postId', addComment);
postrouter.delete('/comment/:postId/:commentId', verifyToken, deleteComment);
postrouter.put('/comment/like/:postId/:commentId', likeComment);

// Stories endpoints (Admin & Super Admin can post stories)
postrouter.get('/stories/getall', getAllStories);
postrouter.delete('/stories/delete/:storyId', deleteStory);
postrouter.post('/stories/create', upload.array('media', 10), createStory); // Supports up to 10 images/videos
postrouter.put('/stories/like/:storyId', likeStory);
postrouter.put('/stories/view/:storyId', viewStory);
postrouter.get('/stories/stats', getStoryStats);
postrouter.get('/saved', getSavedPosts);
postrouter.put('/save/:postId', toggleSavePost);
postrouter.delete('/saved/clear', clearSavedPosts);

export default postrouter;
