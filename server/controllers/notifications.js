import Notification from '../models/notification.js';
import User from '../models/user.js';

// Shared helper used by post/user controllers to emit a notification.
// Never notifies a user about their own action, and never throws into the caller.
export const createNotification = async ({ recipient, sender, type, post = null, postTitle = '' }) => {
    try {
        if (!recipient || !sender || String(recipient) === String(sender)) return;
        const senderUser = await User.findById(sender);
        await Notification.create({
            recipient,
            sender,
            senderName: senderUser?.name || 'Someone',
            senderAvatar: senderUser?.avatar || '',
            type,
            post,
            postTitle,
        });
    } catch (error) {
        // notifications are best-effort; swallow errors
        console.log('notification error:', error.message);
    }
};

// GET /notifications
export const getNotifications = async (req, res) => {
    try {
        const items = await Notification.find({ recipient: req.userId })
            .sort({ createdAt: -1 })
            .limit(50);
        const unread = await Notification.countDocuments({ recipient: req.userId, read: false });
        res.status(200).json({ data: items, unread });
    } catch (error) {
        res.status(500).json({ msg: 'Unable to fetch notifications' });
    }
};

// PATCH /notifications/read  — mark all as read
export const markAllRead = async (req, res) => {
    try {
        await Notification.updateMany({ recipient: req.userId, read: false }, { read: true });
        res.status(200).json({ msg: 'ok' });
    } catch (error) {
        res.status(500).json({ msg: 'Unable to update notifications' });
    }
};

// PATCH /notifications/:id/read — mark one as read
export const markRead = async (req, res) => {
    try {
        const { id } = req.params;
        const notif = await Notification.findOneAndUpdate(
            { _id: id, recipient: req.userId },
            { read: true },
            { new: true }
        );
        if (!notif) return res.status(404).json({ msg: 'Notification not found' });
        res.status(200).json(notif);
    } catch (error) {
        res.status(500).json({ msg: 'Unable to update notification' });
    }
};
