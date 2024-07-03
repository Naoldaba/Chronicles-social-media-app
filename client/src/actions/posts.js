import * as api from '../services';
import {
    FETCH_ALL, FETCH_LIST, FETCH_POST, CREATE, UPDATE, DELETE, START_LOADING, END_LOADING,
} from '../reducers/posts';
import { SET_SAVED } from '../reducers/auth';
import { SHOW_TOAST } from '../reducers/ui';

export const getPosts = (opts = {}) => async (dispatch) => {
    try {
        dispatch(START_LOADING());
        const { data } = await api.fetchPosts(opts);
        dispatch(FETCH_ALL(data));
    } catch (err) {
        console.log(err);
    } finally {
        dispatch(END_LOADING());
    }
};

export const getFeed = (page = 1) => async (dispatch) => {
    try {
        dispatch(START_LOADING());
        const { data } = await api.fetchFeed(page);
        dispatch(FETCH_ALL(data));
    } catch (err) {
        console.log(err);
    } finally {
        dispatch(END_LOADING());
    }
};

export const getPost = (id) => async (dispatch) => {
    try {
        dispatch(START_LOADING());
        const { data } = await api.fetchPost(id);
        dispatch(FETCH_POST(data));
    } catch (err) {
        console.log(err);
    } finally {
        dispatch(END_LOADING());
    }
};

export const getPostsByUser = (id) => async (dispatch) => {
    try {
        dispatch(START_LOADING());
        const { data } = await api.fetchPostsByUser(id);
        dispatch(FETCH_LIST(data));
    } catch (err) {
        console.log(err);
    } finally {
        dispatch(END_LOADING());
    }
};

export const getSavedPosts = () => async (dispatch) => {
    try {
        dispatch(START_LOADING());
        const { data } = await api.fetchSavedPosts();
        dispatch(FETCH_LIST(data));
    } catch (err) {
        console.log(err);
    } finally {
        dispatch(END_LOADING());
    }
};

export const createPost = (newPost) => async (dispatch) => {
    try {
        const { data } = await api.makePost(newPost);
        dispatch(CREATE(data));
        dispatch(SHOW_TOAST({ message: 'Chronicle published', severity: 'success' }));
        return data;
    } catch (err) {
        dispatch(SHOW_TOAST({ message: 'Could not publish chronicle', severity: 'error' }));
        console.log(err);
    }
};

export const updatePost = (id, upPost) => async (dispatch) => {
    try {
        const { data } = await api.updatePost(id, upPost);
        dispatch(UPDATE(data));
        dispatch(SHOW_TOAST({ message: 'Chronicle updated', severity: 'success' }));
        return data;
    } catch (err) {
        dispatch(SHOW_TOAST({ message: 'Could not update chronicle', severity: 'error' }));
        console.log(err);
    }
};

export const deletePost = (id) => async (dispatch) => {
    try {
        await api.deletePost(id);
        dispatch(DELETE(id));
        dispatch(SHOW_TOAST({ message: 'Chronicle deleted', severity: 'info' }));
    } catch (error) {
        dispatch(SHOW_TOAST({ message: 'Could not delete chronicle', severity: 'error' }));
        console.log(error);
    }
};

export const likePost = (id) => async (dispatch) => {
    try {
        const { data } = await api.likePost(id);
        dispatch(UPDATE(data));
    } catch (error) {
        console.log(error);
    }
};

export const savePost = (id) => async (dispatch) => {
    try {
        const { data } = await api.savePost(id);
        dispatch(SET_SAVED(data.savedPosts));
    } catch (error) {
        console.log(error);
    }
};

export const commentPost = (id, text) => async (dispatch) => {
    try {
        const { data } = await api.commentPost(id, text);
        dispatch(UPDATE(data));
        return data;
    } catch (error) {
        dispatch(SHOW_TOAST({ message: 'Could not add comment', severity: 'error' }));
        console.log(error);
    }
};
