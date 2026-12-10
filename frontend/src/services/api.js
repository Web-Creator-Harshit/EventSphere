import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');
/** Uploaded images are served by the backend (/uploads/..); external URLs are used as-is. */
export const assetUrl = (u) => (!u ? '' : u.startsWith('/uploads') ? API_ORIGIN + u : u);

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('es_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('es_token')) {
      localStorage.removeItem('es_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const errMsg = (e, fallback = 'Something went wrong') =>
  e?.response?.data?.message || (e?.request && !e?.response ? 'Cannot reach the server. Is the backend running?' : fallback);
export const fieldErrors = (e) => e?.response?.data?.errors || {};

const d = (p) => p.then((r) => r.data);

export const authApi = {
  signup: (b) => d(api.post('/auth/signup', b)),
  login: (b) => d(api.post('/auth/login', b)),
  me: () => d(api.get('/org/me')),
  update: (b) => d(api.put('/org/me', b)),
};

export const uploadImage = async (file) => {
  const fd = new FormData();
  fd.append('file', file);
  const r = await api.post('/uploads', fd);
  return r.data.url;
};

export const eventApi = {
  dashboard: () => d(api.get('/dashboard')),
  list: () => d(api.get('/events')),
  get: (id) => d(api.get(`/events/${id}`)),
  create: (b) => d(api.post('/events', b)),
  update: (id, b) => d(api.put(`/events/${id}`, b)),
  remove: (id, force = false) => d(api.delete(`/events/${id}`, { params: { force } })),
  publish: (id) => d(api.post(`/events/${id}/publish`)),
  unpublish: (id) => d(api.post(`/events/${id}/unpublish`)),
  close: (id) => d(api.post(`/events/${id}/close`)),
  preview: (id) => d(api.get(`/events/${id}/preview`)),
  stats: (id) => d(api.get(`/events/${id}/stats`)),
  sections: (id) => d(api.get(`/events/${id}/sections`)),
  saveSections: (id, sections) => d(api.put(`/events/${id}/sections`, { sections })),
  formFields: (id) => d(api.get(`/events/${id}/form-fields`)),
  saveFormFields: (id, fields) => d(api.put(`/events/${id}/form-fields`, { fields })),
  tickets: (id) => d(api.get(`/events/${id}/tickets`)),
  createTicket: (id, b) => d(api.post(`/events/${id}/tickets`, b)),
  updateTicket: (id, tid, b) => d(api.put(`/events/${id}/tickets/${tid}`, b)),
  deleteTicket: (id, tid) => d(api.delete(`/events/${id}/tickets/${tid}`)),
  participants: (id, params) => d(api.get(`/events/${id}/participants`, { params })),
  exportCsv: async (id, params) => {
    const r = await api.get(`/events/${id}/participants/export`, { params, responseType: 'blob' });
    const url = URL.createObjectURL(r.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'participants.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};

export const publicApi = {
  events: () => d(api.get('/public/events')),
  event: (slug) => d(api.get(`/public/events/${slug}`)),
  register: (slug, b) => d(api.post(`/public/events/${slug}/register`, b)),
  registration: (n) => d(api.get(`/public/registrations/${n}`)),
};

export default api;
