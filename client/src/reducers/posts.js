import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    posts: [],
    post: null,
    currentPage: 1,
    numberOfPages: 1,
    total: 0,
    isLoading: false,
};

const reducer = createSlice({
    name: 'posts',
    initialState,
    reducers: {
        START_LOADING: (state) => { state.isLoading = true; },
        END_LOADING: (state) => { state.isLoading = false; },
        FETCH_ALL: (state, action) => {
            state.posts = action.payload.data;
            state.currentPage = action.payload.currentPage;
            state.numberOfPages = action.payload.numberOfPages;
            state.total = action.payload.total ?? action.payload.data.length;
        },
        FETCH_LIST: (state, action) => {
            // non-paginated lists (by user, saved)
            state.posts = action.payload.data;
            state.numberOfPages = 1;
            state.currentPage = 1;
        },
        FETCH_POST: (state, action) => { state.post = action.payload; },
        CREATE: (state, action) => { state.posts = [action.payload, ...state.posts]; },
        UPDATE: (state, action) => {
            state.posts = state.posts.map((p) => (p._id === action.payload._id ? action.payload : p));
            if (state.post?._id === action.payload._id) state.post = action.payload;
        },
        DELETE: (state, action) => {
            state.posts = state.posts.filter((p) => p._id !== action.payload);
        },
    },
});

export const {
    START_LOADING,
    END_LOADING,
    FETCH_ALL,
    FETCH_LIST,
    FETCH_POST,
    CREATE,
    UPDATE,
    DELETE,
} = reducer.actions;
export default reducer.reducer;
