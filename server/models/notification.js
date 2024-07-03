import mongoose from 'mongoose';

const notificationSchema = mongoose.Schema(
    {
        recipient: { type: String, required: true, index: true }, // user id who receives it
        sender: { type: String, required: true },                 // user id who triggered it
        senderName: { type: String, default: '' },
        senderAvatar: { type: String, default: '' },
        type: { type: String, enum: ['like', 'comment', 'follow'], required: true },
        post: { type: String, default: null },                    // related post id (null for follows)
        postTitle: { type: String, default: '' },
        read: { type: Boolean, default: false },
    },
    { timestamps: true }
);

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
