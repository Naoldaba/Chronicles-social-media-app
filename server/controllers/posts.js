import mongoose from "mongoose";
import PostMessage from "../models/postMessage.js";
import User from "../models/user.js";
import { createNotification } from "./notifications.js";

const PAGE_SIZE = 8;

// GET /posts?page=&search=&tags=
export const getPosts = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const { search, tags } = req.query;

        const filter = {};
        if (search) {
            const rx = new RegExp(search, "i");
            filter.$or = [{ title: rx }, { message: rx }, { name: rx }];
        }
        if (tags) {
            filter.tags = { $in: tags.split(",").map((t) => t.trim()).filter(Boolean) };
        }

        const total = await PostMessage.countDocuments(filter);
        const posts = await PostMessage.find(filter)
            .sort({ createdAt: -1 })
            .limit(PAGE_SIZE)
            .skip((page - 1) * PAGE_SIZE);

        res.status(200).json({
            data: posts,
            currentPage: page,
            numberOfPages: Math.ceil(total / PAGE_SIZE) || 1,
            total,
        });
    } catch (error) {
        res.status(500).json({ msg: "Unable to fetch posts" });
    }
};

// GET /posts/feed  — posts from people the current user follows (+ their own)
export const getFeed = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const me = await User.findById(req.userId);
        if (!me) return res.status(404).json({ msg: "User not found" });

        const authors = [...(me.following || []), req.userId];
        const filter = { creator: { $in: authors } };

        const total = await PostMessage.countDocuments(filter);
        const posts = await PostMessage.find(filter)
            .sort({ createdAt: -1 })
            .limit(PAGE_SIZE)
            .skip((page - 1) * PAGE_SIZE);

        res.status(200).json({
            data: posts,
            currentPage: page,
            numberOfPages: Math.ceil(total / PAGE_SIZE) || 1,
            total,
        });
    } catch (error) {
        res.status(500).json({ msg: "Unable to fetch feed" });
    }
};

// GET /posts/saved — current user's bookmarks
export const getSavedPosts = async (req, res) => {
    try {
        const me = await User.findById(req.userId);
        if (!me) return res.status(404).json({ msg: "User not found" });
        const posts = await PostMessage.find({ _id: { $in: me.savedPosts || [] } }).sort({ createdAt: -1 });
        res.status(200).json({ data: posts });
    } catch (error) {
        res.status(500).json({ msg: "Unable to fetch saved posts" });
    }
};

// GET /posts/user/:id
export const getPostsByUser = async (req, res) => {
    try {
        const { id } = req.params;
        const posts = await PostMessage.find({ creator: id }).sort({ createdAt: -1 });
        res.status(200).json({ data: posts });
    } catch (error) {
        res.status(500).json({ msg: "Unable to fetch user's posts" });
    }
};

// GET /posts/:id
export const getPost = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ msg: "No post with this id" });
        const post = await PostMessage.findById(id);
        if (!post) return res.status(404).json({ msg: "Post not found" });
        res.status(200).json(post);
    } catch (error) {
        res.status(500).json({ msg: "Unable to fetch post" });
    }
};

export const createPosts = async (req, res) => {
    const post = req.body;
    try {
        const newPost = await PostMessage.create({ ...post, creator: req.userId });
        res.status(201).json(newPost);
    } catch (e) {
        res.status(409).json({ msg: "Unable to create post" });
    }
};

export const updatePost = async (req, res) => {
    const { id: _id } = req.params;
    const post = req.body;
    if (!mongoose.Types.ObjectId.isValid(_id)) return res.status(404).json({ msg: "No post with this id" });

    try {
        const existing = await PostMessage.findById(_id);
        if (!existing) return res.status(404).json({ msg: "Post not found" });
        if (existing.creator !== req.userId) return res.status(403).json({ msg: "Not allowed" });

        const updatedPost = await PostMessage.findByIdAndUpdate(_id, post, { new: true });
        res.status(200).json(updatedPost);
    } catch (err) {
        res.status(400).json({ msg: "Unable to update post" });
    }
};

export const deletePost = async (req, res) => {
    const { id: _id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(_id)) return res.status(400).json({ msg: "No post with this id" });

    try {
        const existing = await PostMessage.findById(_id);
        if (!existing) return res.status(404).json({ msg: "Post not found" });
        if (existing.creator !== req.userId) return res.status(403).json({ msg: "Not allowed" });

        await PostMessage.findByIdAndDelete(_id);
        return res.status(200).json({ msg: "Post deleted successfully", _id });
    } catch (error) {
        return res.status(400).json({ msg: "Unable to delete post" });
    }
};

export const likePost = async (req, res) => {
    const { id: _id } = req.params;
    if (!req.userId) return res.status(401).json({ msg: "Unauthenticated" });
    if (!mongoose.Types.ObjectId.isValid(_id)) return res.status(400).json({ msg: "No such post" });

    try {
        const post = await PostMessage.findById(_id);
        if (!post) return res.status(404).json({ msg: "Post not found" });

        const index = post.likes.findIndex((id) => id === String(req.userId));
        const liking = index === -1;
        if (liking) post.likes.push(req.userId);
        else post.likes = post.likes.filter((id) => id !== String(req.userId));

        const updatedPost = await PostMessage.findByIdAndUpdate(_id, { likes: post.likes }, { new: true });

        if (liking) {
            await createNotification({
                recipient: post.creator,
                sender: req.userId,
                type: 'like',
                post: _id,
                postTitle: post.title,
            });
        }
        return res.status(200).json(updatedPost);
    } catch (error) {
        return res.status(500).json({ msg: "Unable to update like count" });
    }
};

// PATCH /posts/:id/savePost — bookmark / un-bookmark
export const savePost = async (req, res) => {
    const { id: _id } = req.params;
    if (!req.userId) return res.status(401).json({ msg: "Unauthenticated" });
    if (!mongoose.Types.ObjectId.isValid(_id)) return res.status(400).json({ msg: "No such post" });

    try {
        const me = await User.findById(req.userId);
        if (!me) return res.status(404).json({ msg: "User not found" });

        const saved = me.savedPosts || [];
        const index = saved.findIndex((id) => id === _id);
        if (index === -1) saved.push(_id);
        else me.savedPosts = saved.filter((id) => id !== _id);
        me.savedPosts = index === -1 ? saved : me.savedPosts;

        await me.save();
        return res.status(200).json({ savedPosts: me.savedPosts, _id });
    } catch (error) {
        return res.status(500).json({ msg: "Unable to save post" });
    }
};

// POST /posts/:id/comment
export const commentPost = async (req, res) => {
    const { id } = req.params;
    const { text } = req.body;
    if (!req.userId) return res.status(401).json({ msg: "Unauthenticated" });
    if (!text || !text.trim()) return res.status(400).json({ msg: "Comment cannot be empty" });
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ msg: "No such post" });

    try {
        const author = await User.findById(req.userId);
        const post = await PostMessage.findById(id);
        if (!post) return res.status(404).json({ msg: "Post not found" });

        post.comments.push({
            author: req.userId,
            name: author?.name || "Anonymous",
            avatar: author?.avatar || "",
            text: text.trim(),
        });

        const updatedPost = await post.save();

        await createNotification({
            recipient: post.creator,
            sender: req.userId,
            type: 'comment',
            post: id,
            postTitle: post.title,
        });
        return res.status(201).json(updatedPost);
    } catch (error) {
        return res.status(500).json({ msg: "Unable to add comment" });
    }
};
