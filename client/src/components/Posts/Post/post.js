import {
  Card, CardContent, CardActions, Box, Typography, Avatar, IconButton, Chip, Tooltip,
} from '@mui/material';
import ThumbUpAlt from '@mui/icons-material/ThumbUpAlt';
import ThumbUpAltOutlined from '@mui/icons-material/ThumbUpAltOutlined';
import ChatBubbleOutline from '@mui/icons-material/ChatBubbleOutline';
import Bookmark from '@mui/icons-material/Bookmark';
import BookmarkBorder from '@mui/icons-material/BookmarkBorder';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import { deletePost, likePost, savePost } from '../../../actions/posts';
import { BRAND_GRADIENT_SOFT } from '../../../theme/theme';
import ConfirmDialog from '../../feedback/ConfirmDialog';

const Post = ({ post, onEdit }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.authData?.profileInfo);
  const userId = user?._id || user?.sub;
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isOwner = userId && String(post.creator) === String(userId);
  const hasLiked = post.likes?.includes(String(userId));
  const isSaved = user?.savedPosts?.includes(post._id);

  const openDetail = () => navigate(`/posts/${post._id}`);

  const Likes = () => {
    if (!post.likes?.length) return <>{hasLiked ? <ThumbUpAlt fontSize="small" /> : <ThumbUpAltOutlined fontSize="small" />}&nbsp;Like</>;
    return (
      <>
        {hasLiked ? <ThumbUpAlt fontSize="small" /> : <ThumbUpAltOutlined fontSize="small" />}
        &nbsp;{post.likes.length}
      </>
    );
  };

  return (
    <>
    <Card
      sx={{
        borderRadius: 4,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        transition: 'transform .18s ease, box-shadow .18s ease',
        '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 20px 40px -20px rgba(0,0,0,0.5)' },
      }}
    >
      <Box
        onClick={openDetail}
        sx={{
          position: 'relative',
          height: 180,
          cursor: 'pointer',
          backgroundImage: post.selectedFile ? `url(${post.selectedFile})` : BRAND_GRADIENT_SOFT,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {!post.selectedFile && (
          <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', opacity: 0.5 }}>
            <Typography variant="h3">📖</Typography>
          </Box>
        )}
        {isOwner && (
          <Box sx={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 0.5 }}>
            {onEdit && (
              <IconButton
                size="small"
                aria-label="Edit chronicle"
                onClick={(e) => { e.stopPropagation(); onEdit(post._id); }}
                sx={{ bgcolor: 'rgba(0,0,0,0.45)', color: '#fff', '&:hover': { bgcolor: 'rgba(0,0,0,0.65)' } }}
              >
                <EditOutlined fontSize="small" />
              </IconButton>
            )}
            <IconButton
              size="small"
              aria-label="Delete chronicle"
              onClick={(e) => { e.stopPropagation(); setConfirmOpen(true); }}
              sx={{ bgcolor: 'rgba(0,0,0,0.45)', color: '#fff', '&:hover': { bgcolor: 'rgba(251,113,133,0.9)' } }}
            >
              <DeleteOutline fontSize="small" />
            </IconButton>
          </Box>
        )}
      </Box>

      <CardContent sx={{ flex: 1, pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 1.5 }}>
          <Avatar
            src={post.avatar || undefined}
            onClick={(e) => { e.stopPropagation(); if (post.creator) navigate(`/profile/${post.creator}`); }}
            sx={{ width: 34, height: 34, background: 'linear-gradient(135deg,#7c5cff,#22d3ee)', fontSize: 15, cursor: 'pointer' }}
          >
            {post.name?.charAt(0)?.toUpperCase()}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle2" noWrap>{post.name}</Typography>
            <Typography variant="caption" color="text.secondary">{moment(post.createdAt).fromNow()}</Typography>
          </Box>
        </Box>

        <Typography
          variant="h6"
          onClick={openDetail}
          sx={{ cursor: 'pointer', mb: 0.5, lineHeight: 1.25, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {post.title}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {post.message}
        </Typography>

        {post.tags?.filter(Boolean).length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6, mt: 1.5 }}>
            {post.tags.filter(Boolean).slice(0, 3).map((tag) => (
              <Chip
                key={tag}
                label={`#${tag}`}
                size="small"
                onClick={() => navigate(`/?search=${encodeURIComponent(tag)}`)}
                sx={{ bgcolor: 'rgba(124,92,255,0.12)', color: 'primary.main' }}
              />
            ))}
          </Box>
        )}
      </CardContent>

      <CardActions sx={{ px: 2, pb: 1.5, justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title={user ? '' : 'Sign in to like'}>
            <span>
              <IconButton size="small" aria-label="Like" color={hasLiked ? 'primary' : 'default'} disabled={!user} onClick={() => dispatch(likePost(post._id))}>
                <Likes />
              </IconButton>
            </span>
          </Tooltip>
          <IconButton size="small" aria-label="View comments" onClick={openDetail} sx={{ ml: 1 }}>
            <ChatBubbleOutline fontSize="small" />
            <Typography variant="caption" sx={{ ml: 0.5 }}>{post.comments?.length || 0}</Typography>
          </IconButton>
        </Box>
        <Tooltip title={user ? (isSaved ? 'Remove bookmark' : 'Save') : 'Sign in to save'}>
          <span>
            <IconButton size="small" aria-label={isSaved ? 'Remove bookmark' : 'Save'} color={isSaved ? 'secondary' : 'default'} disabled={!user} onClick={() => dispatch(savePost(post._id))}>
              {isSaved ? <Bookmark fontSize="small" /> : <BookmarkBorder fontSize="small" />}
            </IconButton>
          </span>
        </Tooltip>
      </CardActions>
    </Card>
    <ConfirmDialog
      open={confirmOpen}
      title="Delete chronicle?"
      message={`"${post.title}" will be permanently removed. This can't be undone.`}
      confirmLabel="Delete"
      onConfirm={() => dispatch(deletePost(post._id))}
      onClose={() => setConfirmOpen(false)}
    />
    </>
  );
};

export default Post;
