import mongoose from "mongoose";

const commentSchema = mongoose.Schema(
    {
        author: { type: String, required: true }, // user id
        name: { type: String, required: true },   // display name (denormalised)
        avatar: { type: String, default: '' },
        text: { type: String, required: true },
    },
    { timestamps: true, _id: true }
);

const postSchema = mongoose.Schema(
    {
        title: String,
        message: String,
        name: String,
        creator: String,
        tags: [String],
        selectedFile: String,
        likes: {
            type: [String],
            default: [],
        },
        comments: {
            type: [commentSchema],
            default: [],
        },
    },
    { timestamps: true } // createdAt / updatedAt managed automatically
);

// Text index so search can match on title, message and tags.
postSchema.index({ title: 'text', message: 'text', tags: 'text' });

const PostMessage = mongoose.model('PostMessage', postSchema);
export default PostMessage;
