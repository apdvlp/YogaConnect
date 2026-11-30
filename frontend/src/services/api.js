import axios from 'axios';

// Dynamically use environment variable VITE_API_BASE_URL in production,
// with graceful fallback for local development.
const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  if (typeof window !== 'undefined') {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return `http://${window.location.hostname}:8000/api`;
    }
    return 'https://yogaconnect-api-840510906140.asia-south1.run.app/api';
  }
  return 'http://127.0.0.1:8000/api';
};

const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach JWT token if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('yogaconnect_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

export const authService = {
  login: async (username, password) => {
    const response = await api.post('/auth/login/', { username, password });
    return response.data;
  },
  register: async (userData) => {
    const response = await api.post('/auth/register/', userData);
    return response.data;
  },
  getProfile: async () => {
    const response = await api.get('/auth/me/');
    return response.data;
  },
  updateProfile: async (data) => {
    const response = await api.put('/auth/me/', data);
    return response.data;
  },
  changePassword: async (passwords) => {
    const response = await api.post('/auth/change-password/', passwords);
    return response.data;
  },
  resetPassword: async (resetData) => {
    const response = await api.post('/auth/reset-password/', resetData);
    return response.data;
  },
};

export const classesService = {
  getAll: async (params = {}) => {
    const response = await api.get('/classes/', { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/classes/${id}/`);
    return response.data;
  },
  create: async (classData) => {
    const response = await api.post('/classes/', classData);
    return response.data;
  },
  update: async (id, classData) => {
    const response = await api.put(`/classes/${id}/`, classData);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/classes/${id}/`);
    return response.data;
  },
};

export const instructorsService = {
  getAll: async () => {
    const response = await api.get('/instructors/');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/instructors/${id}/`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/instructors/', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/instructors/${id}/`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/instructors/${id}/`);
    return response.data;
  },
};

export const bookingsService = {
  getAll: async (params = {}) => {
    const response = await api.get('/bookings/', { params });
    return response.data;
  },
  create: async (bookingData) => {
    const response = await api.post('/bookings/', bookingData);
    return response.data;
  },
  cancel: async (id) => {
    const response = await api.post(`/bookings/${id}/cancel/`);
    return response.data;
  },
};

export const paymentsService = {
  process: async (paymentData) => {
    const response = await api.post('/payments/process/', paymentData);
    return response.data;
  },
  getAll: async () => {
    const response = await api.get('/payments/');
    return response.data;
  },
  create: async (paymentData) => {
    const response = await api.post('/payments/', paymentData);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/payments/${id}/`);
    return response.data;
  },
  razorpayCreateOrder: async (classId) => {
    const response = await api.post('/payments/razorpay/create-order/', { class_id: classId });
    return response.data;
  },
  razorpayVerifyPayment: async (verificationData) => {
    const response = await api.post('/payments/razorpay/verify/', verificationData);
    return response.data;
  },
};

export const blogService = {
  getAll: async (params = {}) => {
    const response = await api.get('/blogs/', { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/blogs/${id}/`);
    return response.data;
  },
  create: async (blogData) => {
    const response = await api.post('/blogs/', blogData);
    return response.data;
  },
  update: async (id, blogData) => {
    const response = await api.put(`/blogs/${id}/`, blogData);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/blogs/${id}/`);
    return response.data;
  },
  addComment: async (blogId, comment_text) => {
    const response = await api.post(`/blogs/${blogId}/comments/`, { comment_text });
    return response.data;
  },
};

export const adminService = {
  getStats: async () => {
    const response = await api.get('/admin/stats/');
    return response.data;
  },
  getUsers: async () => {
    const response = await api.get('/users/');
    return response.data;
  },
  updateUserRole: async (userId, role) => {
    const response = await api.put(`/users/${userId}/`, { role });
    return response.data;
  },
};

export const wishlistService = {
  getAll: async () => {
    const response = await api.get('/wishlist/');
    return response.data;
  },
  toggle: async (classId) => {
    const response = await api.post('/wishlist/', { class_id: classId });
    return response.data;
  },
};

export const contactService = {
  sendMessage: async (data) => {
    const response = await api.post('/contact/', data);
    return response.data;
  },
  getAll: async () => {
    const response = await api.get('/contact/');
    return response.data;
  },
  updateStatus: async (id, is_resolved) => {
    const response = await api.put(`/contact/${id}/`, { is_resolved });
    return response.data;
  },
  deleteMessage: async (id) => {
    const response = await api.delete(`/contact/${id}/`);
    return response.data;
  }
};

export default api;
