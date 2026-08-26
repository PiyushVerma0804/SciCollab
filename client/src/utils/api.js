import axios from 'axios';

export const getApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (!envUrl) return 'http://localhost:5000/api';
  const cleaned = envUrl.trim().replace(/\/+$/, '');
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
};

export const API_URL = getApiBaseUrl();

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/me'),
  verifyToken: () => api.get('/auth/verify')
};

// File APIs
export const fileAPI = {
  upload: (formData, onProgress) => {
    return api.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      }
    });
  },
  getMyFiles: () => api.get('/files/my-files'),
  getMetadata: (fileId) => api.get(`/files/${fileId}/metadata`),
  getStreamUrl: (fileId) => `${API_URL}/files/${fileId}/stream`,
  delete: (fileId) => api.delete(`/files/${fileId}`)
};

// Session APIs
export const sessionAPI = {
  create: (data) => api.post('/sessions', data),
  getMySessions: () => api.get('/sessions/my-sessions'),
  getById: (sessionId) => api.get(`/sessions/${sessionId}`),
  join: (sessionId, role = 'viewer') => api.post(`/sessions/${sessionId}/join`, { role }),
  joinViaToken: (token) => api.post(`/sessions/join/${token}`, {}),
  createInvite: (sessionId, data = {}) => api.post(`/sessions/${sessionId}/invite`, data),
  getInvitations: (sessionId) => api.get(`/sessions/${sessionId}/invitations`),
  revokeInvitation: (invitationId) => api.delete(`/sessions/invitations/${invitationId}`),
  save: (sessionId, data) => api.post(`/sessions/${sessionId}/save`, data),
  getAnnotations: (sessionId) => api.get(`/sessions/${sessionId}/annotations`),
  delete: (sessionId) => api.delete(`/sessions/${sessionId}`),
  getNotes: (sessionId) => api.get(`/sessions/${sessionId}/notes`),
  addNote: (sessionId, content) => api.post(`/sessions/${sessionId}/notes`, { content }),
  updateNote: (sessionId, noteId, content) => api.put(`/sessions/${sessionId}/notes/${noteId}`, { content }),
  deleteNote: (sessionId, noteId) => api.delete(`/sessions/${sessionId}/notes/${noteId}`)
};

// Annotation APIs
export const annotationAPI = {
  create: (data) => api.post('/annotations', data),
  getById: (annotationId) => api.get(`/annotations/${annotationId}`),
  update: (annotationId, data) => api.put(`/annotations/${annotationId}`, data),
  delete: (annotationId) => api.delete(`/annotations/${annotationId}`),
  getBySession: (sessionId) => api.get(`/annotations/session/${sessionId}`)
};

export default api;
