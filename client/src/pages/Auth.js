import { useState } from 'react';
import {
  Box, Container, Paper, Grid, Typography, Button, TextField, InputAdornment, IconButton, Divider, Stack,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import AutoStories from '@mui/icons-material/AutoStories';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { signup, signin, googleSignIn } from '../actions/auth';
import { BRAND_GRADIENT } from '../theme/theme';

const initialState = { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' };

const Auth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSignUp) dispatch(signup(formData, navigate));
    else dispatch(signin(formData, navigate));
  };

  const handleGoogleSuccess = (response) => {
    const decoded = jwtDecode(response.credential);
    dispatch(googleSignIn(
      { googleId: decoded.sub, email: decoded.email, name: decoded.name, avatar: decoded.picture },
      navigate,
    ));
  };

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 8 } }}>
      <Paper sx={{ borderRadius: 5, overflow: 'hidden' }}>
        <Grid container>
          {/* Brand panel */}
          <Grid item xs={12} md={5}
            sx={{ p: 4, color: '#fff', background: BRAND_GRADIENT, display: { xs: 'none', md: 'flex' }, flexDirection: 'column', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
              <AutoStories />
              <Typography variant="h6" sx={{ fontWeight: 900 }}>Chronicle</Typography>
            </Box>
            <Box>
              <Typography variant="h4" sx={{ mb: 1 }}>Welcome back.</Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Share your moments, follow people you love, and keep every story that matters.
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>Chronicles of AAU</Typography>
          </Grid>

          {/* Form panel */}
          <Grid item xs={12} md={7} sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="h5" sx={{ mb: 0.5 }}>{isSignUp ? 'Create your account' : 'Sign in'}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {isSignUp ? 'Join the community in seconds.' : 'Welcome back — pick up where you left off.'}
            </Typography>

            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={2}>
                {isSignUp && (
                  <Stack direction="row" spacing={2}>
                    <TextField name="firstName" label="First name" fullWidth required onChange={handleChange} />
                    <TextField name="lastName" label="Last name" fullWidth required onChange={handleChange} />
                  </Stack>
                )}
                <TextField name="email" label="Email" type="email" fullWidth required onChange={handleChange} />
                <TextField
                  name="password" label="Password" fullWidth required
                  type={showPassword ? 'text' : 'password'} onChange={handleChange}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword((s) => !s)} edge="end">
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                {isSignUp && (
                  <TextField name="confirmPassword" label="Repeat password" type={showPassword ? 'text' : 'password'} fullWidth required onChange={handleChange} />
                )}
                <Button type="submit" variant="contained" size="large" fullWidth>
                  {isSignUp ? 'Sign up' : 'Sign in'}
                </Button>
              </Stack>
            </Box>

            <Divider sx={{ my: 3 }}>or</Divider>
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => {}} shape="pill" />
            </Box>

            <Button fullWidth onClick={() => setIsSignUp((v) => !v)} sx={{ mt: 3 }} color="inherit">
              {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default Auth;
