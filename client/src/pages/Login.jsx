import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { login } from '../services/auth';
import { TextField, Button, Paper, Typography, Stack, Box, IconButton, InputAdornment, Divider, FormControlLabel, Checkbox } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('rememberCreds') === 'true';
      const savedEmail = localStorage.getItem('savedEmail') || '';
      const savedPassword = localStorage.getItem('savedPassword') || '';
      if (saved && (savedEmail || savedPassword)) {
        setRemember(true);
        setEmail(savedEmail);
        setPassword(savedPassword);
      }
    } catch (_) {}
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password, remember);
      try {
        if (remember) {
          localStorage.setItem('rememberCreds', 'true');
          localStorage.setItem('savedEmail', email);
          localStorage.setItem('savedPassword', password);
        } else {
          localStorage.removeItem('rememberCreds');
          localStorage.removeItem('savedEmail');
          localStorage.removeItem('savedPassword');
        }
      } catch (_) {}
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <Box sx={{ minHeight: '70vh', display: 'grid', placeItems: 'center', px: 2 }}>
      <Paper elevation={3} sx={{ p: 4, width: '100%', maxWidth: 420, borderRadius: 2 }}>
        <Stack spacing={2} alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>Welcome back</Typography>
          <Typography variant="body2" color="text.secondary">Sign in to your GlobalNotes account</Typography>
        </Stack>
        <form onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              required
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton aria-label="toggle password visibility" onClick={() => setShowPassword(s => !s)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            <FormControlLabel control={<Checkbox checked={remember} onChange={(e)=> setRemember(e.target.checked)} />} label="Remember me" />
            {remember && (
              <Typography variant="caption" color="text.secondary">
                This will save your email and password on this device.
              </Typography>
            )}
            {error && <Typography color="error" variant="body2">{error}</Typography>}
            <Button type="submit" variant="contained" size="large">Sign in</Button>
            <Divider>
              <Typography variant="caption" color="text.secondary">or</Typography>
            </Divider>
            <Typography variant="body2" color="text.secondary" align="center">
              Don't have an account? <Link to="/register">Create one</Link>
            </Typography>
          </Stack>
        </form>
      </Paper>
    </Box>
  );
}
