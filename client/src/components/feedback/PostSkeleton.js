import { Card, Skeleton, Box } from '@mui/material';

const PostSkeleton = () => (
  <Card sx={{ borderRadius: 4, overflow: 'hidden', height: '100%' }}>
    <Skeleton variant="rectangular" height={190} animation="wave" />
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
        <Skeleton variant="circular" width={36} height={36} />
        <Skeleton variant="text" width="45%" />
      </Box>
      <Skeleton variant="text" width="80%" height={28} />
      <Skeleton variant="text" width="100%" />
      <Skeleton variant="text" width="60%" />
      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
        <Skeleton variant="rounded" width={70} height={28} />
        <Skeleton variant="rounded" width={70} height={28} />
      </Box>
    </Box>
  </Card>
);

export default PostSkeleton;
