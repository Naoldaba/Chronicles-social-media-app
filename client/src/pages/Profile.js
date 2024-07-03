import { useEffect, useState } from 'react';
import {
  Box, Container, Typography, Avatar, Button, Stack, Paper, Divider, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
} from '@mui/material';
import EditOutlined from '@mui/icons-material/EditOutlined';
import FileBase from 'react-file-base64';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import Posts from '../components/Posts/posts';
import { getPostsByUser } from '../actions/posts';
import { saveProfile } from '../actions/auth';
import { UPDATE_PROFILE } from '../reducers/auth';
import * as api from '../services';
import { BRAND_GRADIENT } from '../theme/theme';

const Stat = ({ label, value }) => (
  <Box sx={{ textAlign: 'center' }}>
    <Typography variant="h6">{value}</Typography>
    <Typography variant="caption" color="text.secondary">{label}</Typography>
  </Box>
);

const Profile = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const me = useSelector((state) => state.auth.authData?.profileInfo);

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '', avatar: '' });

  const isSelf = me?._id === id;
  const isFollowing = me?.following?.includes(id) || profile?.followers?.includes(me?._id);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const { data } = await api.fetchProfile(id);
      setProfile(data);
      setForm({ name: data.name || '', bio: data.bio || '', avatar: data.avatar || '' });
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => {
    loadProfile();
    dispatch(getPostsByUser(id));
  }, [id]);

  const handleFollow = async () => {
    try {
      const { data } = await api.followUser(id);
      dispatch(UPDATE_PROFILE({ following: data.me.following }));
      setProfile((p) => ({ ...p, followers: data.target.followers }));
    } catch { /* ignore */ }
  };

  const handleSaveProfile = async () => {
    const updated = await dispatch(saveProfile(id, form));
    if (updated) setProfile((p) => ({ ...p, ...updated }));
    setEditOpen(false);
  };

  if (loading || !profile) {
    return <Box sx={{ display: 'grid', placeItems: 'center', py: 12 }}><CircularProgress /></Box>;
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper sx={{ borderRadius: 5, overflow: 'hidden', mb: 4 }}>
        <Box sx={{ height: 120, background: BRAND_GRADIENT, opacity: 0.85 }} />
        <Box sx={{ px: { xs: 3, md: 4 }, pb: 3 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems={{ sm: 'flex-end' }} sx={{ mt: -5 }}>
            <Avatar src={profile.avatar || undefined}
              sx={{ width: 96, height: 96, border: '4px solid', borderColor: 'background.paper', background: BRAND_GRADIENT, fontSize: 40 }}>
              {profile.name?.charAt(0)?.toUpperCase()}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5">{profile.name}</Typography>
              <Typography variant="body2" color="text.secondary">{profile.email}</Typography>
            </Box>
            {isSelf ? (
              <Button variant="outlined" color="inherit" startIcon={<EditOutlined />} onClick={() => setEditOpen(true)}>
                Edit profile
              </Button>
            ) : me ? (
              <Button variant={isFollowing ? 'outlined' : 'contained'} color={isFollowing ? 'inherit' : 'primary'} onClick={handleFollow}>
                {isFollowing ? 'Following' : 'Follow'}
              </Button>
            ) : null}
          </Stack>

          {profile.bio && <Typography variant="body1" sx={{ mt: 2, maxWidth: 560 }}>{profile.bio}</Typography>}

          <Stack direction="row" spacing={4} sx={{ mt: 3 }} divider={<Divider orientation="vertical" flexItem />}>
            <Stat label="Chronicles" value={profile.postCount || 0} />
            <Stat label="Followers" value={profile.followers?.length || 0} />
            <Stat label="Following" value={profile.following?.length || 0} />
          </Stack>
        </Box>
      </Paper>

      <Typography variant="h6" sx={{ mb: 2 }}>Chronicles</Typography>
      <Posts
        emptyTitle="No chronicles yet"
        emptySubtitle={isSelf ? 'Share your first moment from the home page.' : `${profile.name} hasn't posted yet.`}
      />

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: 4 } }}>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar src={form.avatar || undefined} sx={{ width: 64, height: 64, background: BRAND_GRADIENT }}>
                {form.name?.charAt(0)?.toUpperCase()}
              </Avatar>
              <FileBase type="file" multiple={false} onDone={({ base64 }) => setForm({ ...form, avatar: base64 })} />
            </Stack>
            <TextField label="Name" fullWidth value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField label="Bio" fullWidth multiline minRows={3} inputProps={{ maxLength: 280 }}
              value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })}
              helperText={`${form.bio.length}/280`} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveProfile}>Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Profile;
