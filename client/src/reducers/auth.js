import { createSlice } from '@reduxjs/toolkit';

const stored = (() => {
    try { return JSON.parse(localStorage.getItem('profile')); } catch { return null; }
})();

const authSlice = createSlice({
    name: 'auth',
    initialState: { authData: stored || null },
    reducers: {
        AUTH: (state, action) => {
            localStorage.setItem('profile', JSON.stringify(action.payload));
            state.authData = action.payload;
        },
        LOGOUT: (state) => {
            localStorage.removeItem('profile');
            state.authData = null;
        },
        UPDATE_PROFILE: (state, action) => {
            if (!state.authData) return;
            state.authData = { ...state.authData, profileInfo: { ...state.authData.profileInfo, ...action.payload } };
            localStorage.setItem('profile', JSON.stringify(state.authData));
        },
        SET_SAVED: (state, action) => {
            if (!state.authData) return;
            state.authData.profileInfo = { ...state.authData.profileInfo, savedPosts: action.payload };
            localStorage.setItem('profile', JSON.stringify(state.authData));
        },
    },
});

export const { AUTH, LOGOUT, UPDATE_PROFILE, SET_SAVED } = authSlice.actions;
export default authSlice.reducer;
