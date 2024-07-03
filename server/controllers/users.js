import mongoose from 'mongoose';
import User from '../models/user.js';
import PostMessage from '../models/postMessage.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { createNotification } from './notifications.js';

const signToken = (user) =>
    jwt.sign({ email: user.email, id: user._id }, process.env.SECRET_KEY, { expiresIn: '7d' });

export const signin = async (req, res) => {
    try {
        const { email, password } = req.body;
        // password is select:false in the schema, so request it explicitly
        const registeredUser = await User.findOne({ email }).select('+password');
        if (!registeredUser) return res.status(404).json({ msg: "No such user" });
        if (!registeredUser.password) {
            return res.status(400).json({ msg: "This account uses Google sign-in" });
        }

        const isCorrectPwd = await bcrypt.compare(password, registeredUser.password);
        if (!isCorrectPwd) return res.status(400).json({ msg: "Invalid credentials" });

        const token = signToken(registeredUser);
        return res.status(200).json({ profileInfo: registeredUser.toJSON(), token });
    } catch (error) {
        return res.status(500).json({ msg: "Something went wrong" });
    }
};

export const signup = async (req, res) => {
    try {
        const { firstName, lastName, email, password, confirmPassword } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ msg: "User already exists" });
        if (password !== confirmPassword) return res.status(400).json({ msg: "Passwords do not match" });

        const hashedPwd = await bcrypt.hash(password, 12);
        const user = await User.create({
            email,
            password: hashedPwd,
            name: `${firstName} ${lastName}`.trim(),
        });

        const token = signToken(user);
        return res.status(201).json({ profileInfo: user.toJSON(), token });
    } catch (error) {
        return res.status(500).json({ msg: "Something went wrong" });
    }
};

// POST /user/googleSignIn — upsert the Google account into our DB and return an app token.
// Body: { googleId, email, name, avatar }
export const googleSignIn = async (req, res) => {
    try {
        const { googleId, email, name, avatar } = req.body;
        if (!email) return res.status(400).json({ msg: "Missing Google account email" });

        let user = await User.findOne({ email });
        if (!user) {
            user = await User.create({ email, name: name || email, googleId, avatar: avatar || '' });
        } else if (!user.googleId) {
            user.googleId = googleId;
            if (avatar && !user.avatar) user.avatar = avatar;
            await user.save();
        }

        const token = signToken(user);
        return res.status(200).json({ profileInfo: user.toJSON(), token });
    } catch (error) {
        return res.status(500).json({ msg: "Google sign-in failed" });
    }
};

// GET /user/:id — public profile + counts
export const getProfile = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ msg: "No such user" });
        const user = await User.findById(id);
        if (!user) return res.status(404).json({ msg: "User not found" });

        const postCount = await PostMessage.countDocuments({ creator: id });
        return res.status(200).json({ ...user.toJSON(), postCount });
    } catch (error) {
        return res.status(500).json({ msg: "Unable to fetch profile" });
    }
};

// PATCH /user/:id — update own bio / avatar / name
export const updateProfile = async (req, res) => {
    try {
        const { id } = req.params;
        if (req.userId !== id) return res.status(403).json({ msg: "Not allowed" });

        const { bio, avatar, name } = req.body;
        const update = {};
        if (bio !== undefined) update.bio = bio;
        if (avatar !== undefined) update.avatar = avatar;
        if (name !== undefined && name.trim()) update.name = name.trim();

        const user = await User.findByIdAndUpdate(id, update, { new: true });
        return res.status(200).json(user.toJSON());
    } catch (error) {
        return res.status(500).json({ msg: "Unable to update profile" });
    }
};

// PATCH /user/:id/follow — follow / unfollow a user
export const followUser = async (req, res) => {
    try {
        const { id } = req.params; // target
        if (!req.userId) return res.status(401).json({ msg: "Unauthenticated" });
        if (req.userId === id) return res.status(400).json({ msg: "You cannot follow yourself" });
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ msg: "No such user" });

        const me = await User.findById(req.userId);
        const target = await User.findById(id);
        if (!me || !target) return res.status(404).json({ msg: "User not found" });

        const isFollowing = me.following.includes(id);
        if (isFollowing) {
            me.following = me.following.filter((u) => u !== id);
            target.followers = target.followers.filter((u) => u !== req.userId);
        } else {
            me.following.push(id);
            target.followers.push(req.userId);
        }

        await me.save();
        await target.save();

        if (!isFollowing) {
            await createNotification({ recipient: id, sender: req.userId, type: 'follow' });
        }
        return res.status(200).json({ me: me.toJSON(), target: target.toJSON(), isFollowing: !isFollowing });
    } catch (error) {
        return res.status(500).json({ msg: "Unable to follow user" });
    }
};
