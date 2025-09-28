import api from './api';

export const uploadFile = async (file, name, config = {}) => {
  const form = new FormData();
  form.append('file', file);
  if (name) form.append('name', name);
  const { data } = await api.post('/files/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    ...config,
  });
  return data;
};

export const listFiles = async () => (await api.get('/files/list')).data;
export const deleteFile = async (id) => (await api.delete(`/files/${id}`)).data;
