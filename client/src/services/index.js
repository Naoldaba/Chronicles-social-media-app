import axios from 'axios';

// The backend base URL is configured via REACT_APP_API_URL in the environment
// (see client/.env / client/.env.example). CRA reads REACT_APP_* at build time.
// Falls back to the local dev server; trailing slashes are trimmed so request
// paths like `/posts` don't produce a double slash.
const baseURL = (process.env.REACT_APP_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

const API = axios.create({ baseURL });

API.interceptors.request.use((req) => {
    const stored = localStorage.getItem('profile');
    if (stored) {
        req.headers.Authorization = `Bearer ${JSON.parse(stored).token}`;
    }
    return req;
});

// ---- Posts ----
export const fetchPosts = ({ page = 1, search = '', tags = '' } = {}) =>
    API.get('/posts', { params: { page, search, tags } });
export const fetchFeed = (page = 1) => API.get('/posts/feed', { params: { page } });
export const fetchPost = (id) => API.get(`/posts/${id}`);
export const fetchPostsByUser = (id) => API.get(`/posts/user/${id}`);
export const fetchSavedPosts = () => API.get('/posts/saved');
export const makePost = (newPost) => API.post('/posts', newPost);
export const updatePost = (id, updatedPost) => API.patch(`/posts/${id}`, updatedPost);
export const deletePost = (id) => API.delete(`/posts/${id}`);
export const likePost = (id) => API.patch(`/posts/${id}/likePost`);
export const savePost = (id) => API.patch(`/posts/${id}/savePost`);
export const commentPost = (id, text) => API.post(`/posts/${id}/comment`, { text });
export const uploadImage = (image) => API.post('/posts/upload', { image });

// ---- Users / auth ----
export const signIn = (formData) => API.post('/user/signin', formData);
export const signUp = (formData) => API.post('/user/signup', formData);
export const googleSignIn = (payload) => API.post('/user/googleSignIn', payload);
export const fetchProfile = (id) => API.get(`/user/${id}`);
export const updateProfile = (id, data) => API.patch(`/user/${id}`, data);
export const followUser = (id) => API.patch(`/user/${id}/follow`);

// ---- Notifications ----
export const fetchNotifications = () => API.get('/notifications');
export const markAllNotificationsRead = () => API.patch('/notifications/read');
export const markNotificationRead = (id) => API.patch(`/notifications/${id}/read`);
