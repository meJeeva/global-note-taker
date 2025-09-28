import React from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import LogoutIcon from '@mui/icons-material/Logout';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { Link, useNavigate } from 'react-router-dom';

function isAuthed() { return !!localStorage.getItem('token'); }

export default function NavBar() {
  const navigate = useNavigate();
  const [themeMode, setThemeMode] = React.useState(() => localStorage.getItem('themeMode') || 'dark');
  React.useEffect(() => {
    const handler = () => setThemeMode(localStorage.getItem('themeMode') || 'dark');
    window.addEventListener('theme:toggle', handler);
    window.addEventListener('theme:set', handler);
    return () => {
      window.removeEventListener('theme:toggle', handler);
      window.removeEventListener('theme:set', handler);
    };
  }, []);
  const logout = () => { localStorage.removeItem('token'); navigate('/login'); };
  const toggleTheme = () => {
    window.dispatchEvent(new Event('theme:toggle'));
    setTimeout(() => setThemeMode(localStorage.getItem('themeMode') || 'dark'), 0);
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>GlobalNotes</Typography>
        <Stack direction="row" spacing={2}>
          <Tooltip title={`Switch to ${themeMode === 'dark' ? 'light' : 'dark'} theme`}>
            <IconButton color="inherit" onClick={toggleTheme} aria-label="toggle theme">
              {themeMode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
          </Tooltip>
          {isAuthed() && <Button color="inherit" component={Link} to="/dashboard">Dashboard</Button>}
          {isAuthed() && <Button color="inherit" component={Link} to="/public">Public Notes</Button>}
          {!isAuthed() && <Button color="inherit" component={Link} to="/login">Login</Button>}
          {!isAuthed() && <Button color="inherit" component={Link} to="/register">Register</Button>}
          {isAuthed() && (
            <Tooltip title="Logout">
              <IconButton color="inherit" onClick={logout} aria-label="logout">
                <LogoutIcon />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
