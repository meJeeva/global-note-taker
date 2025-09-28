import api from './api';

export const login = async (email, password, remember = false) => {
  const { data } = await api.post('/auth/login', { email, password });
  if (remember) {
    localStorage.setItem('token', data.token);
    sessionStorage.removeItem('token');
  } else {
    sessionStorage.setItem('token', data.token);
    localStorage.removeItem('token');
  }
  return data.user;
};

export const register = async (name, email, password, remember = true) => {
  const { data } = await api.post('/auth/register', { name, email, password });
  if (remember) {
    localStorage.setItem('token', data.token);
    sessionStorage.removeItem('token');
  } else {
    sessionStorage.setItem('token', data.token);
    localStorage.removeItem('token');
  }
  return data.user;
};

export const logout = () => { localStorage.removeItem('token'); sessionStorage.removeItem('token'); };
