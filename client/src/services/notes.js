import api from './api';

export const listMyNotes = async () => (await api.get('/notes')).data;
export const listPublicNotes = async () => (await api.get('/notes/public')).data;
export const getNote = async (id) => (await api.get(`/notes/${id}`)).data;
export const createNote = async (note) => {
  const config = note instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined;
  return (await api.post('/notes', note, config)).data;
};
export const updateNote = async (id, note) => {
  const config = note instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined;
  return (await api.put(`/notes/${id}`, note, config)).data;
};
export const deleteNote = async (id) => (await api.delete(`/notes/${id}`)).data;
