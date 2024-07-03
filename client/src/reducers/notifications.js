import { createSlice } from '@reduxjs/toolkit';
import * as api from '../services';

const slice = createSlice({
  name: 'notifications',
  initialState: { items: [], unread: 0 },
  reducers: {
    SET_NOTIFICATIONS: (state, action) => {
      state.items = action.payload.data;
      state.unread = action.payload.unread;
    },
    MARK_ALL_READ: (state) => {
      state.items = state.items.map((n) => ({ ...n, read: true }));
      state.unread = 0;
    },
  },
});

export const { SET_NOTIFICATIONS, MARK_ALL_READ } = slice.actions;

export const loadNotifications = () => async (dispatch) => {
  try {
    const { data } = await api.fetchNotifications();
    dispatch(SET_NOTIFICATIONS(data));
  } catch { /* ignore */ }
};

export const markAllNotificationsRead = () => async (dispatch) => {
  try {
    await api.markAllNotificationsRead();
    dispatch(MARK_ALL_READ());
  } catch { /* ignore */ }
};

export default slice.reducer;
