import { createTheme } from '@mui/material/styles';

// Brand gradient reused across the app.
export const BRAND_GRADIENT = 'linear-gradient(135deg, #7c5cff 0%, #22d3ee 100%)';
export const BRAND_GRADIENT_SOFT = 'linear-gradient(135deg, rgba(124,92,255,0.18) 0%, rgba(34,211,238,0.18) 100%)';

const getDesignTokens = (mode) => ({
  palette: {
    mode,
    primary: { main: '#7c5cff', light: '#9d84ff', dark: '#5b3fe0', contrastText: '#ffffff' },
    secondary: { main: '#22d3ee', contrastText: '#06121a' },
    success: { main: '#34d399' },
    error: { main: '#fb7185' },
    warning: { main: '#fbbf24' },
    ...(mode === 'dark'
      ? {
          background: { default: '#0a0a12', paper: 'rgba(22, 22, 34, 0.72)' },
          text: { primary: '#f4f4fb', secondary: 'rgba(244,244,251,0.62)' },
          divider: 'rgba(255,255,255,0.08)',
        }
      : {
          background: { default: '#f4f5fb', paper: 'rgba(255,255,255,0.82)' },
          text: { primary: '#141421', secondary: 'rgba(20,20,33,0.6)' },
          divider: 'rgba(20,20,33,0.08)',
        }),
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: "'Inter', 'Roboto', 'Helvetica', 'Arial', sans-serif",
    h3: { fontWeight: 800, letterSpacing: '-0.02em' },
    h4: { fontWeight: 800, letterSpacing: '-0.02em' },
    h5: { fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontWeight: 700 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: (themeParam) => ({
        body: {
          backgroundColor: themeParam.palette.background.default,
          backgroundImage:
            mode === 'dark'
              ? 'radial-gradient(1200px 600px at 15% -10%, rgba(124,92,255,0.22), transparent 60%), radial-gradient(1000px 500px at 100% 0%, rgba(34,211,238,0.16), transparent 55%)'
              : 'radial-gradient(1200px 600px at 15% -10%, rgba(124,92,255,0.14), transparent 60%), radial-gradient(1000px 500px at 100% 0%, rgba(34,211,238,0.12), transparent 55%)',
          backgroundAttachment: 'fixed',
          minHeight: '100vh',
        },
        '::-webkit-scrollbar': { width: 10, height: 10 },
        '::-webkit-scrollbar-thumb': {
          background: mode === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.18)',
          borderRadius: 8,
        },
      }),
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backdropFilter: 'blur(14px)',
          border: `1px solid ${mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(20,20,33,0.06)'}`,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 999, paddingInline: 18 },
        containedPrimary: {
          backgroundImage: BRAND_GRADIENT,
          boxShadow: '0 8px 24px -8px rgba(124,92,255,0.6)',
          '&:hover': { backgroundImage: BRAND_GRADIENT, filter: 'brightness(1.05)' },
        },
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined' },
    },
    MuiOutlinedInput: {
      styleOverrides: { root: { borderRadius: 12 } },
    },
  },
});

export const buildTheme = (mode) => createTheme(getDesignTokens(mode));
