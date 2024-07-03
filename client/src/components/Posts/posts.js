import { Grid } from '@mui/material';
import { useSelector } from 'react-redux';
import Post from './Post/post';
import PostSkeleton from '../feedback/PostSkeleton';
import EmptyState from '../feedback/EmptyState';

const Posts = ({ onEdit, emptyTitle, emptySubtitle, emptyAction }) => {
  const { posts, isLoading } = useSelector((state) => state.posts);

  if (isLoading) {
    return (
      <Grid container spacing={2.5}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Grid item xs={12} sm={6} key={i}>
            <PostSkeleton />
          </Grid>
        ))}
      </Grid>
    );
  }

  if (!posts?.length) {
    return (
      <EmptyState
        title={emptyTitle || 'No chronicles yet'}
        subtitle={emptySubtitle || 'Be the first to share a moment.'}
        action={emptyAction}
      />
    );
  }

  return (
    <Grid container spacing={2.5}>
      {posts.map((post) => (
        <Grid key={post._id} item xs={12} sm={6}>
          <Post post={post} onEdit={onEdit} />
        </Grid>
      ))}
    </Grid>
  );
};

export default Posts;
