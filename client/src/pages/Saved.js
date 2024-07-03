import { useEffect } from 'react';
import { Container, Typography, Box } from '@mui/material';
import BookmarkBorder from '@mui/icons-material/BookmarkBorder';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Posts from '../components/Posts/posts';
import { getSavedPosts } from '../actions/posts';

const Saved = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.authData?.profileInfo);

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    dispatch(getSavedPosts());
  }, []);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <BookmarkBorder color="secondary" />
        <Typography variant="h4">Saved chronicles</Typography>
      </Box>
      <Posts
        emptyTitle="No saved chronicles"
        emptySubtitle="Tap the bookmark icon on any chronicle to save it for later."
      />
    </Container>
  );
};

export default Saved;
