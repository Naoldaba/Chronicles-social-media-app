import { useState, useEffect, useRef } from 'react';
import { Box, Typography, TextField, Button, Stack, IconButton, CircularProgress } from '@mui/material';
import CloudUploadOutlined from '@mui/icons-material/CloudUploadOutlined';
import Close from '@mui/icons-material/Close';
import { useDispatch, useSelector } from 'react-redux';
import { createPost, updatePost } from '../../actions/posts';
import * as api from '../../services';

const empty = { title: '', message: '', tags: '', selectedFile: '' };

const Form = ({ currId, setCurrId, onClose }) => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.authData?.profileInfo);
  const post = useSelector((state) => (currId ? state.posts.posts.find((p) => p._id === currId) : null));
  const [postData, setPostData] = useState(empty);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (post) setPostData({ ...post, tags: Array.isArray(post.tags) ? post.tags.join(',') : post.tags });
  }, [post]);

  const clear = () => {
    setCurrId?.(null);
    setPostData(empty);
  };

  const processFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result;
      setUploading(true);
      try {
        // Routes through the server, which uses object storage when configured
        // and otherwise returns the inline data URL (base64 fallback).
        const { data } = await api.uploadImage(base64);
        setPostData((prev) => ({ ...prev, selectedFile: data.url || base64 }));
      } catch {
        setPostData((prev) => ({ ...prev, selectedFile: base64 }));
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...postData,
      name: user?.name,
      avatar: user?.avatar || '',
      tags: typeof postData.tags === 'string' ? postData.tags.split(',').map((t) => t.trim()).filter(Boolean) : postData.tags,
    };
    if (currId) await dispatch(updatePost(currId, payload));
    else await dispatch(createPost(payload));
    clear();
    onClose?.();
  };

  if (!user?.name) {
    return (
      <Typography variant="body2" align="center" color="text.secondary" sx={{ py: 3 }}>
        Please sign in to create your own chronicles.
      </Typography>
    );
  }

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate autoComplete="off">
      <Stack spacing={2.2}>
        <Typography variant="h6">{currId ? 'Edit chronicle' : 'New chronicle'}</Typography>
        <TextField name="title" label="Title" fullWidth value={postData.title}
          onChange={(e) => setPostData({ ...postData, title: e.target.value })} required />
        <TextField name="message" label="What happened? (Markdown supported)" fullWidth multiline minRows={4} value={postData.message}
          onChange={(e) => setPostData({ ...postData, message: e.target.value })} required />
        <TextField name="tags" label="Tags (comma separated)" fullWidth value={postData.tags}
          onChange={(e) => setPostData({ ...postData, tags: e.target.value })} />

        {postData.selectedFile ? (
          <Box sx={{ position: 'relative', borderRadius: 3, overflow: 'hidden' }}>
            <Box sx={{ height: 170, backgroundImage: `url(${postData.selectedFile})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
            <IconButton
              size="small" aria-label="Remove image"
              onClick={() => setPostData({ ...postData, selectedFile: '' })}
              sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(0,0,0,0.55)', color: '#fff', '&:hover': { bgcolor: 'rgba(0,0,0,0.75)' } }}
            >
              <Close fontSize="small" />
            </IconButton>
          </Box>
        ) : (
          <Box
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            sx={{
              cursor: 'pointer', borderRadius: 3, p: 3, textAlign: 'center',
              border: (t) => `2px dashed ${dragOver ? t.palette.primary.main : t.palette.divider}`,
              bgcolor: (t) => (dragOver ? 'rgba(124,92,255,0.08)' : 'transparent'),
              transition: 'all .15s ease',
            }}
          >
            {uploading ? (
              <CircularProgress size={28} />
            ) : (
              <>
                <CloudUploadOutlined color="primary" sx={{ fontSize: 34, mb: 1 }} />
                <Typography variant="body2">Drag & drop an image here, or click to browse</Typography>
              </>
            )}
            <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => processFile(e.target.files?.[0])} />
          </Box>
        )}

        <Stack direction="row" spacing={1.5}>
          <Button type="submit" variant="contained" size="large" sx={{ flex: 1 }} disabled={uploading}>
            {currId ? 'Save changes' : 'Publish'}
          </Button>
          <Button onClick={() => { clear(); onClose?.(); }} color="inherit" variant="outlined">
            Cancel
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
};

export default Form;
