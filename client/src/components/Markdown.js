import { Box } from '@mui/material';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Renders Markdown with styling that inherits the MUI theme.
const Markdown = ({ children }) => (
  <Box
    sx={{
      color: 'text.secondary',
      lineHeight: 1.8,
      '& p': { my: 1.2 },
      '& a': { color: 'primary.main', textDecoration: 'underline' },
      '& h1, & h2, & h3': { color: 'text.primary', mt: 2, mb: 1, fontWeight: 800 },
      '& ul, & ol': { pl: 3, my: 1 },
      '& code': {
        px: 0.6, py: 0.2, borderRadius: 1, fontSize: '0.85em',
        bgcolor: (t) => (t.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'),
      },
      '& pre': {
        p: 2, borderRadius: 2, overflow: 'auto',
        bgcolor: (t) => (t.palette.mode === 'dark' ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.05)'),
      },
      '& pre code': { bgcolor: 'transparent', p: 0 },
      '& blockquote': {
        borderLeft: '3px solid', borderColor: 'primary.main', pl: 2, ml: 0, my: 1.5, opacity: 0.9,
      },
      '& img': { maxWidth: '100%', borderRadius: 2 },
      '& table': { borderCollapse: 'collapse', width: '100%', my: 1.5 },
      '& th, & td': { border: (t) => `1px solid ${t.palette.divider}`, px: 1.2, py: 0.8 },
    }}
  >
    <ReactMarkdown remarkPlugins={[remarkGfm]}>{children || ''}</ReactMarkdown>
  </Box>
);

export default Markdown;
