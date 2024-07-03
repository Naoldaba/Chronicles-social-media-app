import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
    name: 'ui',
    initialState: { toast: { open: false, message: '', severity: 'success' } },
    reducers: {
        SHOW_TOAST: (state, action) => {
            state.toast = {
                open: true,
                message: action.payload.message,
                severity: action.payload.severity || 'success',
            };
        },
        HIDE_TOAST: (state) => { state.toast.open = false; },
    },
});

export const { SHOW_TOAST, HIDE_TOAST } = uiSlice.actions;

// convenience thunk
export const notify = (message, severity = 'success') => (dispatch) =>
    dispatch(SHOW_TOAST({ message, severity }));

export default uiSlice.reducer;
