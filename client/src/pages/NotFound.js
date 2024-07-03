import { Container, Box, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { BRAND_GRADIENT } from '../theme/theme';

const NotFound = () => {
  const navigate = useNavigate();
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 8, md: 14 }, textAlign: 'center' }}>
      <Typography
        variant="h1"
        sx={{
          fontWeight: 900, fontSize: { xs: 90, md: 140 }, lineHeight: 1,
          background: BRAND_GRADIENT, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}
      >
        404
      </Typography>
      <Typography variant="h5" sx={{ mt: 1 }}>This chapter doesn't exist</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mt: 1, mb: 4 }}>
        The page you're looking for may have been moved or never written.
      </Typography>
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
        <Button variant="contained" size="large" onClick={() => navigate('/')}>Back home</Button>
        <Button variant="outlined" color="inherit" size="large" onClick={() => navigate(-1)}>Go back</Button>
      </Box>
    </Container>
  );
};

export default NotFound;
