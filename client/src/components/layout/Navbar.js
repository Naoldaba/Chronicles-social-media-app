import { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Box, Typography, Button, Avatar, IconButton, Menu, MenuItem,
  ListItemIcon, Divider, Tooltip, useMediaQuery,
} from '@mui/material';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import BookmarkBorder from '@mui/icons-material/BookmarkBorder';
import PersonOutline from '@mui/icons-material/PersonOutline';
import Logout from '@mui/icons-material/Logout';
import AutoStories from '@mui/icons-material/AutoStories';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { jwtDecode } from 'jwt-decode';
import { LOGOUT } from '../../reducers/auth';
import { useColorMode } from '../../theme/ColorModeContext';
import { BRAND_GRADIENT } from '../../theme/theme';
import SearchBar from './SearchBar';
import NotificationsMenu from './NotificationsMenu';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { mode, toggleColorMode } = useColorMode();
  const authData = useSelector((state) => state.auth.authData);
  const isDesktop = useMediaQuery((t) => t.breakpoints.up('md'));

  const [anchorEl, setAnchorEl] = useState(null);
  const user = authData?.profileInfo;

  const logout = () => {
    dispatch(LOGOUT());
    setAnchorEl(null);
    navigate('/');
  };

  // auto-logout on expired app token
  useEffect(() => {
    const token = authData?.token;
    if (token && token.length < 500) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.exp * 1000 < Date.now()) logout();
      } catch { /* ignore */ }
    }
  }, [location]);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        top: 0,
        bgcolor: 'background.paper',
        backdropFilter: 'blur(16px)',
        borderBottom: (t) => `1px solid ${t.palette.divider}`,
        color: 'text.primary',
      }}
    >
      <Toolbar sx={{ gap: 2, py: 1, maxWidth: 1200, mx: 'auto', width: '100%' }}>
        <Box
          component={Link}
          to="/"
          sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mr: 1 }}
        >
          <Box
            sx={{
              width: 38, height: 38, borderRadius: 2, display: 'grid', placeItems: 'center',
              background: BRAND_GRADIENT, color: '#fff',
            }}
          >
            <AutoStories fontSize="small" />
          </Box>
          {isDesktop && (
            <Typography
              variant="h6"
              sx={{
                fontWeight: 900,
                background: BRAND_GRADIENT,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Chronicle
            </Typography>
          )}
        </Box>

        <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <SearchBar />
        </Box>

        <Tooltip title={mode === 'dark' ? 'Light mode' : 'Dark mode'}>
          <IconButton onClick={toggleColorMode} color="inherit">
            {mode === 'dark' ? <LightModeOutlined /> : <DarkModeOutlined />}
          </IconButton>
        </Tooltip>

        {user ? (
          <>
            <NotificationsMenu />
            <Tooltip title="Account">
              <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ p: 0.5 }}>
                <Avatar
                  src={user.avatar || undefined}
                  sx={{ width: 36, height: 36, background: BRAND_GRADIENT, fontWeight: 700 }}
                >
                  {user.name?.charAt(0)?.toUpperCase()}
                </Avatar>
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{ sx: { mt: 1, minWidth: 200, borderRadius: 3 } }}
            >
              <Box sx={{ px: 2, py: 1 }}>
                <Typography variant="subtitle2" noWrap>{user.name}</Typography>
                <Typography variant="caption" color="text.secondary" noWrap>{user.email}</Typography>
              </Box>
              <Divider />
              <MenuItem onClick={() => { setAnchorEl(null); navigate(`/profile/${user._id}`); }}>
                <ListItemIcon><PersonOutline fontSize="small" /></ListItemIcon>
                Profile
              </MenuItem>
              <MenuItem onClick={() => { setAnchorEl(null); navigate('/saved'); }}>
                <ListItemIcon><BookmarkBorder fontSize="small" /></ListItemIcon>
                Saved
              </MenuItem>
              <Divider />
              <MenuItem onClick={logout}>
                <ListItemIcon><Logout fontSize="small" /></ListItemIcon>
                Log out
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Button component={Link} to="/auth" variant="contained">Sign in</Button>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
