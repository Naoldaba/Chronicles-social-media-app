import express from 'express';
import {
    getPosts,
    getFeed,
    getSavedPosts,
    getPostsByUser,
    getPost,
    createPosts,
    updatePost,
    deletePost,
    likePost,
    savePost,
    commentPost,
} from '../controllers/posts.js';
import { uploadImage } from '../controllers/upload.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.post('/upload', auth, uploadImage);

// Specific routes before the parameterised "/:id".
router.get('/', getPosts);
router.get('/feed', auth, getFeed);
router.get('/saved', auth, getSavedPosts);
router.get('/user/:id', getPostsByUser);
router.get('/:id', getPost);

router.post('/', auth, createPosts);
router.patch('/:id', auth, updatePost);
router.delete('/:id', auth, deletePost);
router.patch('/:id/likePost', auth, likePost);
router.patch('/:id/savePost', auth, savePost);
router.post('/:id/comment', auth, commentPost);

export default router;
