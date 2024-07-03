import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Box } from '@mui/material';
import Navbar from './components/layout/Navbar';
import Toaster from './components/feedback/Toaster';
import Home from './pages/Home';
import Auth from './pages/Auth';
import PostDetail from './pages/PostDetail';
import Profile from './pages/Profile';
import Saved from './pages/Saved';
import NotFound from './pages/NotFound';

function App() {
  return (
    <BrowserRouter>
      <Box sx={{ minHeight: '100vh' }}>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/posts/:id" element={<PostDetail />} />
          <Route path="/profile/:id" element={<Profile />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster />
      </Box>
    </BrowserRouter>
  );
}

export default App;
