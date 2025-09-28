import React, { useEffect, useMemo, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

function Root() {
  const [mode, setMode] = useState(() => localStorage.getItem('themeMode') || 'dark');

  useEffect(() => {
    const onToggle = () => setMode((m) => {
      const next = m === 'dark' ? 'light' : 'dark';
      localStorage.setItem('themeMode', next);
      return next;
    });
    const onSet = (e) => {
      const next = (e && e.detail) || 'light';
      localStorage.setItem('themeMode', next);
      setMode(next);
    };
    window.addEventListener('theme:toggle', onToggle);
    window.addEventListener('theme:set', onSet);
    return () => {
      window.removeEventListener('theme:toggle', onToggle);
      window.removeEventListener('theme:set', onSet);
    };
  }, []);

  const theme = useMemo(() => createTheme({
    palette: mode === 'dark' ? {
      mode: 'dark',
      primary: { main: '#7C3AED' },
      secondary: { main: '#22D3EE' },
      background: { default: '#0B1021', paper: '#111827' },
      text: { primary: '#E5E7EB', secondary: '#9CA3AF' },
      divider: 'rgba(255,255,255,0.12)'
    } : {
      mode: 'light',
      primary: { main: '#7C3AED' },
      secondary: { main: '#0EA5E9' },
      background: { default: '#F9FAFB', paper: '#FFFFFF' },
      text: { primary: '#111827', secondary: '#4B5563' },
      divider: 'rgba(0,0,0,0.12)'
    },
    typography: {
      fontFamily: 'Inter, Roboto, Helvetica, Arial, sans-serif',
      fontSize: 13,
      h5: { fontSize: '1.15rem', fontWeight: 600 },
      h6: { fontSize: '1.0rem', fontWeight: 600 },
      subtitle1: { fontSize: '0.95rem' },
      body1: { fontSize: '0.92rem' },
      body2: { fontSize: '0.84rem' },
      button: { fontSize: '0.85rem', textTransform: 'none' },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: { scrollbarWidth: 'none', msOverflowStyle: 'none' },
          body: { scrollbarWidth: 'none', msOverflowStyle: 'none' },
          '::-webkit-scrollbar': { display: 'none', width: 0, height: 0 },
        },
      },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none', borderRadius: 12 } } },
      MuiButton: { styleOverrides: { root: { borderRadius: 10 } } },
      MuiCard: { styleOverrides: { root: { borderRadius: 14 } } },
      MuiAppBar: { styleOverrides: { root: { backgroundImage: 'none' } } },
    },
  }), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
