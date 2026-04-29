import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:2000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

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

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Service APIs
export const serviceAPI = {
  getAll: (params) => api.get('/services', { params }),
  getById: (id) => api.get(`/services/${id}`),
  getPopular: () => api.get('/services/popular'),
  create: (data) => api.post('/services', data),
  update: (id, data) => api.put(`/services/${id}`, data),
  delete: (id) => api.delete(`/services/${id}`),
  toggleStatus: (id) => api.patch(`/services/${id}/toggle`)
};

// Booking APIs
export const bookingAPI = {
  create: (data) => api.post('/bookings', data),
  getMyBookings: () => api.get('/bookings/my-bookings'),
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
  getAvailableSlots: (date) => api.get('/bookings/available-slots', { params: { date } })
};

// Auth APIs
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data)
};

// Payment APIs
export const paymentAPI = {
  create: (data) => api.post('/payments/create', data),
  getStatus: (bookingId) => api.get(`/payments/status/${bookingId}`),
  getHistory: () => api.get('/payments/history'),
  bankTransfer: (data) => api.post('/payments/bank-transfer', data)
};

// Admin APIs
export const adminAPI = {
  getAllBookings: () => api.get('/admin/bookings'),
  updateBookingStatus: (id, status) => api.put(`/admin/bookings/${id}`, { status }),
  getDashboard: () => api.get('/admin/dashboard'),
  getAllUsers: () => api.get('/admin/users'),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}`, { role })
};

// Consultant APIs
export const consultantAPI = {
  sendMessage: (data) => api.post('/consultant/message', data),
  getConversation: (userId) => api.get(`/consultant/conversation/${userId}`),
  getConversations: () => api.get('/consultant/conversations'),
  markAsRead: (conversationId) => api.put(`/consultant/read/${conversationId}`),
  getOnlineConsultants: () => api.get('/consultant/online-consultants'),
  startSession: (consultantId) => api.post('/consultant/start-session', { consultantId })
};

export default api;