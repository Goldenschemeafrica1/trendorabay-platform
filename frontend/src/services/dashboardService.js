import api from './api';

const dashboardService = {
  // Get dashboard overview: stats, counts, profile completion
  getOverview: async () => {
    const response = await api.get('/dashboard/overview', { skipCache: true });
    return response.data;
  },

  // Get recent activity feed
  getActivity: async (limit = 10) => {
    const response = await api.get('/dashboard/activity', { params: { limit }, skipCache: true });
    return response.data;
  },

  // Get current user's profile
  getProfile: async () => {
    const response = await api.get('/users/profile', { skipCache: true });
    return response.data;
  },

  // Update current user's profile
  updateProfile: async (data) => {
    const response = await api.put('/users/profile', data);
    return response.data;
  },

  // Update a capability profile (creator | business | seller)
  updateCapability: async (type, payload) => {
    const response = await api.put(`/users/capabilities/${type}`, payload);
    return response.data;
  },

  // Upload an image for capability profiles (logo, cover)
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const response = await api.post('/users/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }
};

export default dashboardService;
