import * as api from '../services';
import { AUTH, UPDATE_PROFILE } from '../reducers/auth';
import { SHOW_TOAST } from '../reducers/ui';

const errMsg = (error, fallback) => error?.response?.data?.msg || fallback;

export const signin = (formData, navigate) => async (dispatch) => {
    try {
        const { data } = await api.signIn(formData);
        dispatch(AUTH(data));
        dispatch(SHOW_TOAST({ message: `Welcome back, ${data.profileInfo.name}`, severity: 'success' }));
        navigate('/');
    } catch (error) {
        dispatch(SHOW_TOAST({ message: errMsg(error, 'Sign in failed'), severity: 'error' }));
    }
};

export const signup = (formData, navigate) => async (dispatch) => {
    try {
        const { data } = await api.signUp(formData);
        dispatch(AUTH(data));
        dispatch(SHOW_TOAST({ message: 'Account created 🎉', severity: 'success' }));
        navigate('/');
    } catch (error) {
        dispatch(SHOW_TOAST({ message: errMsg(error, 'Sign up failed'), severity: 'error' }));
    }
};

export const googleSignIn = (payload, navigate) => async (dispatch) => {
    try {
        const { data } = await api.googleSignIn(payload);
        dispatch(AUTH(data));
        dispatch(SHOW_TOAST({ message: `Welcome, ${data.profileInfo.name}`, severity: 'success' }));
        navigate('/');
    } catch (error) {
        dispatch(SHOW_TOAST({ message: errMsg(error, 'Google sign-in failed'), severity: 'error' }));
    }
};

export const saveProfile = (id, profileData) => async (dispatch) => {
    try {
        const { data } = await api.updateProfile(id, profileData);
        dispatch(UPDATE_PROFILE({ bio: data.bio, avatar: data.avatar, name: data.name }));
        dispatch(SHOW_TOAST({ message: 'Profile updated', severity: 'success' }));
        return data;
    } catch (error) {
        dispatch(SHOW_TOAST({ message: errMsg(error, 'Could not update profile'), severity: 'error' }));
    }
};
