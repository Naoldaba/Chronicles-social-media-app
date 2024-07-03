import express from 'express';
import { getNotifications, markAllRead, markRead } from '../controllers/notifications.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.get('/', auth, getNotifications);
router.patch('/read', auth, markAllRead);
router.patch('/:id/read', auth, markRead);

export default router;
