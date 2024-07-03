import { useState, useEffect } from 'react';
import { InputBase, Box } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useNavigate, useSearchParams } from 'react-router-dom';

const SearchBar = ({ fullWidth = false }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [value, setValue] = useState(params.get('search') || '');

  useEffect(() => { setValue(params.get('search') || ''); }, [params]);

  const submit = (e) => {
    e.preventDefault();
    const q = value.trim();
    navigate(q ? `/?search=${encodeURIComponent(q)}` : '/');
  };

  return (
    <Box
      component="form"
      onSubmit={submit}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 2,
        height: 44,
        width: fullWidth ? '100%' : { xs: '100%', sm: 320 },
        borderRadius: 999,
        bgcolor: (t) => (t.palette.mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(20,20,33,0.05)'),
        border: (t) => `1px solid ${t.palette.divider}`,
      }}
    >
      <SearchIcon fontSize="small" color="disabled" />
      <InputBase
        placeholder="Search chronicles, people, tags…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        sx={{ flex: 1, fontSize: 14 }}
      />
    </Box>
  );
};

export default SearchBar;
