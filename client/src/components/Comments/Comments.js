import { useState } from 'react';
import { Box, Typography, Avatar, TextField, Button, Stack, Divider } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import moment from 'moment';
import { commentPost } from '../../actions/posts';

const Comments = ({ post }) => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.authData?.profileInfo);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const comments = post?.comments || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    await dispatch(commentPost(post._id, text));
    setText('');
    setSubmitting(false);
  };

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Comments {comments.length > 0 && `(${comments.length})`}
      </Typography>

      {user ? (
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', gap: 1.5, mb: 3 }}>
          <Avatar src={user.avatar || undefined} sx={{ width: 38, height: 38, background: 'linear-gradient(135deg,#7c5cff,#22d3ee)' }}>
            {user.name?.charAt(0)?.toUpperCase()}
          </Avatar>
          <TextField
            fullWidth size="small" placeholder="Add a comment…" value={text}
            onChange={(e) => setText(e.target.value)} multiline maxRows={4}
          />
          <Button type="submit" variant="contained" disabled={!text.trim() || submitting}>Post</Button>
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Sign in to join the conversation.</Typography>
      )}

      <Stack spacing={2}>
        {comments.length === 0 && (
          <Typography variant="body2" color="text.secondary">No comments yet — be the first.</Typography>
        )}
        {[...comments].reverse().map((c, i) => (
          <Box key={c._id || i} sx={{ display: 'flex', gap: 1.5 }}>
            <Avatar src={c.avatar || undefined} sx={{ width: 34, height: 34, fontSize: 14 }}>
              {c.name?.charAt(0)?.toUpperCase()}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                <Typography variant="subtitle2">{c.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {c.createdAt ? moment(c.createdAt).fromNow() : ''}
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{c.text}</Typography>
              {i < comments.length - 1 && <Divider sx={{ mt: 2 }} />}
            </Box>
          </Box>
        ))}
      </Stack>
    </Box>
  );
};

export default Comments;
