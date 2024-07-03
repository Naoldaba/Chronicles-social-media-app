import { Box, Typography } from '@mui/material';
import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined';

const EmptyState = ({ icon, title = 'Nothing here yet', subtitle = '', action = null }) => (
  <Box
    sx={{
      textAlign: 'center',
      py: 10,
      px: 3,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 1.5,
    }}
  >
    <Box
      sx={{
        width: 84,
        height: 84,
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        background: (t) => (t.palette.mode === 'dark' ? 'rgba(124,92,255,0.12)' : 'rgba(124,92,255,0.1)'),
        color: 'primary.main',
        mb: 1,
      }}
    >
      {icon || <AutoStoriesOutlined sx={{ fontSize: 40 }} />}
    </Box>
    <Typography variant="h6">{title}</Typography>
    {subtitle && (
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
        {subtitle}
      </Typography>
    )}
    {action}
  </Box>
);

export default EmptyState;
