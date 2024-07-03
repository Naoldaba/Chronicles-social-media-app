import mongoose from 'mongoose';

const userSchema = mongoose.Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        // Not required (Google accounts have no local password) and never returned by default.
        password: { type: String, select: false },
        googleId: { type: String },
        avatar: { type: String, default: '' },
        bio: { type: String, default: '', maxlength: 280 },
        followers: { type: [String], default: [] },
        following: { type: [String], default: [] },
        savedPosts: { type: [String], default: [] },
    },
    { timestamps: true }
);

// Expose virtual counts and strip the password when serialised.
userSchema.set('toJSON', {
    virtuals: true,
    transform: (_doc, ret) => {
        delete ret.password;
        return ret;
    },
});

const User = mongoose.model('User', userSchema);
export default User;
