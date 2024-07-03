import { useEffect, useState } from 'react';
import {
  Box, Container, Typography, Tabs, Tab, Pagination, Dialog, DialogContent, Fab, Button, Chip, Stack,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Posts from '../components/Posts/posts';
import Form from '../components/Form/form';
import { getPosts, getFeed } from '../actions/posts';
import { BRAND_GRADIENT } from '../theme/theme';

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const user = useSelector((state) => state.auth.authData?.profileInfo);
  const { numberOfPages, currentPage, total } = useSelector((state) => state.posts);

  const search = params.get('search') || '';
  const [tab, setTab] = useState('discover');
  const [page, setPage] = useState(1);
  const [currId, setCurrId] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => { setPage(1); }, [search, tab]);

  useEffect(() => {
    if (tab === 'following' && user) dispatch(getFeed(page));
    else dispatch(getPosts({ page, search }));
  }, [page, search, tab]);

  const openCreate = () => { setCurrId(null); setOpen(true); };
  const openEdit = (id) => { setCurrId(id); setOpen(true); };
  const closeDialog = () => { setOpen(false); setCurrId(null); };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Hero */}
      <Box
        sx={{
          borderRadius: 5, p: { xs: 3, md: 5 }, mb: 4, position: 'relative', overflow: 'hidden',
          border: (t) => `1px solid ${t.palette.divider}`,
          background: (t) => (t.palette.mode === 'dark'
            ? 'linear-gradient(135deg, rgba(124,92,255,0.22), rgba(34,211,238,0.12))'
            : 'linear-gradient(135deg, rgba(124,92,255,0.14), rgba(34,211,238,0.1))'),
        }}
      >
        <Typography variant="h3" sx={{ mb: 1, maxWidth: 640 }}>
          Every moment deserves a{' '}
          <Box component="span" sx={{ background: BRAND_GRADIENT, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            chronicle
          </Box>
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 560, mb: 3 }}>
          Share your stories, moments and memories with the community. Follow people, join the conversation, and keep what matters.
        </Typography>
        {user ? (
          <Button variant="contained" size="large" startIcon={<AddIcon />} onClick={openCreate}>
            Share a chronicle
          </Button>
        ) : (
          <Button variant="contained" size="large" onClick={() => navigate('/auth')}>
            Join Chronicle
          </Button>
        )}
      </Box>

      {search && (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary">Results for</Typography>
          <Chip label={search} onDelete={() => navigate('/')} color="primary" variant="outlined" />
          {typeof total === 'number' && <Typography variant="body2" color="text.secondary">· {total} found</Typography>}
        </Stack>
      )}

      {!search && (
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
          <Tab value="discover" label="Discover" />
          {user && <Tab value="following" label="Following" />}
        </Tabs>
      )}

      <Posts
        onEdit={openEdit}
        emptyTitle={tab === 'following' ? 'Your feed is quiet' : search ? 'No matches' : 'No chronicles yet'}
        emptySubtitle={
          tab === 'following'
            ? 'Follow people to see their chronicles here.'
            : search ? 'Try a different search term.' : 'Be the first to share a moment.'
        }
      />

      {numberOfPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={numberOfPages}
            page={currentPage}
            onChange={(_, value) => { setPage(value); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            color="primary"
            shape="rounded"
          />
        </Box>
      )}

      {user && (
        <Fab
          color="primary"
          onClick={openCreate}
          sx={{ position: 'fixed', bottom: 28, right: 28, backgroundImage: BRAND_GRADIENT, display: { md: 'none' } }}
        >
          <AddIcon />
        </Fab>
      )}

      <Dialog open={open} onClose={closeDialog} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: 4 } }}>
        <DialogContent sx={{ p: 3 }}>
          <Form currId={currId} setCurrId={setCurrId} onClose={closeDialog} />
        </DialogContent>
      </Dialog>
    </Container>
  );
};

export default Home;
