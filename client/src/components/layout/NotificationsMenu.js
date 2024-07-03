import { useState, useEffect } from 'react';
import {
  IconButton, Badge, Menu, Box, Typography, Button, Avatar, ListItemButton, Divider, Tooltip,
} from '@mui/material';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutline from '@mui/icons-material/ChatBubbleOutline';
import PersonAddAlt from '@mui/icons-material/PersonAddAlt';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import { loadNotifications, markAllNotificationsRead } from '../../reducers/notifications';

const iconFor = (type) => {
  if (type === 'like') return <FavoriteBorder fontSize="small" color="error" />;
  if (type === 'comment') return <ChatBubbleOutline fontSize="small" color="primary" />;
  return <PersonAddAlt fontSize="small" color="secondary" />;
};

const textFor = (n) => {
  if (n.type === 'like') return `${n.senderName} liked "${n.postTitle}"`;
  if (n.type === 'comment') return `${n.senderName} commented on "${n.postTitle}"`;
  return `${n.senderName} started following you`;
};

const NotificationsMenu = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, unread } = useSelector((state) => state.notifications);
  const authData = useSelector((state) => state.auth.authData);
  const [anchorEl, setAnchorEl] = useState(null);

  // poll every 60s while signed in
  useEffect(() => {
    if (!authData) return undefined;
    dispatch(loadNotifications());
    const id = setInterval(() => dispatch(loadNotifications()), 60000);
    return () => clearInterval(id);
  }, [authData, dispatch]);

  if (!authData) return null;

  const open = (e) => {
    setAnchorEl(e.currentTarget);
    if (unread > 0) dispatch(markAllNotificationsRead());
  };

  const go = (n) => {
    setAnchorEl(null);
    if (n.type === 'follow') navigate(`/profile/${n.sender}`);
    else if (n.post) navigate(`/posts/${n.post}`);
  };

  return (
    <>
      <Tooltip title="Notifications">
        <IconButton color="inherit" aria-label="Notifications" onClick={open}>
          <Badge badgeContent={unread} color="error">
            <NotificationsNoneOutlined />
          </Badge>
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{ sx: { mt: 1, width: 340, maxHeight: 440, borderRadius: 3 } }}
      >
        <Box sx={{ px: 2, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Notifications</Typography>
          {items.length > 0 && (
            <Button size="small" onClick={() => dispatch(markAllNotificationsRead())}>Mark all read</Button>
          )}
        </Box>
        <Divider />
        {items.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">You're all caught up.</Typography>
          </Box>
        ) : (
          items.map((n) => (
            <ListItemButton key={n._id} onClick={() => go(n)} sx={{ gap: 1.5, py: 1.2, bgcolor: n.read ? 'transparent' : 'rgba(124,92,255,0.08)' }}>
              <Avatar src={n.senderAvatar || undefined} sx={{ width: 36, height: 36 }}>
                {n.senderName?.charAt(0)?.toUpperCase()}
              </Avatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" sx={{ lineHeight: 1.3 }}>{textFor(n)}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {iconFor(n.type)} {moment(n.createdAt).fromNow()}
                </Typography>
              </Box>
            </ListItemButton>
          ))
        )}
      </Menu>
    </>
  );
};

export default NotificationsMenu;
