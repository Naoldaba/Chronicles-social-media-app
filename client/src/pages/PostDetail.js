import { useEffect } from 'react';
import {
  Box, Container, Typography, Avatar, Chip, Stack, IconButton, Button, Paper, CircularProgress, Divider,
} from '@mui/material';
import ThumbUpAlt from '@mui/icons-material/ThumbUpAlt';
import ThumbUpAltOutlined from '@mui/icons-material/ThumbUpAltOutlined';
import Bookmark from '@mui/icons-material/Bookmark';
import BookmarkBorder from '@mui/icons-material/BookmarkBorder';
import ArrowBack from '@mui/icons-material/ArrowBack';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import moment from 'moment';
import { getPost, likePost, savePost } from '../actions/posts';
import Comments from '../components/Comments/Comments';
import Markdown from '../components/Markdown';

const PostDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { post, isLoading } = useSelector((state) => state.posts);
  const user = useSelector((state) => state.auth.authData?.profileInfo);
  const userId = user?._id;

  useEffect(() => { dispatch(getPost(id)); }, [id, dispatch]);

  if (isLoading || !post || post._id !== id) {
    return <Box sx={{ display: 'grid', placeItems: 'center', py: 12 }}><CircularProgress /></Box>;
  }

  const hasLiked = post.likes?.includes(String(userId));
  const isSaved = user?.savedPosts?.includes(post._id);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)} sx={{ mb: 2 }} color="inherit">Back</Button>

      <Paper sx={{ borderRadius: 5, overflow: 'hidden' }}>
        {post.selectedFile && (
          <Box sx={{ height: { xs: 220, md: 360 }, backgroundImage: `url(${post.selectedFile})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
        )}
        <Box sx={{ p: { xs: 3, md: 4 } }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
            <Avatar
              src={post.avatar || undefined}
              onClick={() => post.creator && navigate(`/profile/${post.creator}`)}
              sx={{ width: 44, height: 44, background: 'linear-gradient(135deg,#7c5cff,#22d3ee)', cursor: 'pointer' }}
            >
              {post.name?.charAt(0)?.toUpperCase()}
            </Avatar>
            <Box>
              <Typography variant="subtitle1" sx={{ cursor: 'pointer' }} onClick={() => post.creator && navigate(`/profile/${post.creator}`)}>
                {post.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">{moment(post.createdAt).format('MMM D, YYYY · h:mm A')}</Typography>
            </Box>
          </Stack>

          <Typography variant="h4" sx={{ mb: 2 }}>{post.title}</Typography>
          <Box sx={{ mb: 3 }}>
            <Markdown>{post.message}</Markdown>
          </Box>

          {post.tags?.filter(Boolean).length > 0 && (
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1, mb: 3 }}>
              {post.tags.filter(Boolean).map((tag) => (
                <Chip key={tag} label={`#${tag}`} onClick={() => navigate(`/?search=${encodeURIComponent(tag)}`)}
                  sx={{ bgcolor: 'rgba(124,92,255,0.12)', color: 'primary.main' }} />
              ))}
            </Stack>
          )}

          <Divider sx={{ mb: 2 }} />
          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              startIcon={hasLiked ? <ThumbUpAlt /> : <ThumbUpAltOutlined />}
              variant={hasLiked ? 'contained' : 'outlined'}
              disabled={!user}
              onClick={() => dispatch(likePost(post._id))}
            >
              {post.likes?.length || 0} {post.likes?.length === 1 ? 'Like' : 'Likes'}
            </Button>
            <IconButton color={isSaved ? 'secondary' : 'default'} disabled={!user} onClick={() => dispatch(savePost(post._id))}>
              {isSaved ? <Bookmark /> : <BookmarkBorder />}
            </IconButton>
          </Stack>
        </Box>
      </Paper>

      <Paper sx={{ borderRadius: 5, p: { xs: 3, md: 4 }, mt: 3 }}>
        <Comments post={post} />
      </Paper>
    </Container>
  );
};

export default PostDetail;
