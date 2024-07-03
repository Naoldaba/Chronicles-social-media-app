import express from 'express';
import { signin, signup, googleSignIn, getProfile, updateProfile, followUser } from '../controllers/users.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.post('/signin', signin);
router.post('/signup', signup);
router.post('/googleSignIn', googleSignIn);

router.get('/:id', getProfile);
router.patch('/:id', auth, updateProfile);
router.patch('/:id/follow', auth, followUser);

export default router;
