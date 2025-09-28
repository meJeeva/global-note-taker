import api from './api';

export const getDbStats = async () => (await api.get('/admin/db-stats')).data;
