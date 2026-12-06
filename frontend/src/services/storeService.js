import api from './api';

const storeService = {
  // Get current user's store (null if not set up)
  getMyStore: async () => {
    const response = await api.get('/stores/mine', { skipCache: true });
    return response.data;
  },

  // Get current user's store stats
  getMyStoreStats: async () => {
    const response = await api.get('/stores/mine/stats', { skipCache: true });
    return response.data;
  },

  // Create store
  createStore: async (data) => {
    const response = await api.post('/stores', data);
    return response.data;
  },

  // Update store
  updateStore: async (data) => {
    const response = await api.put('/stores/mine', data);
    return response.data;
  },

  // Get public store by slug
  getStoreBySlug: async (slug) => {
    const response = await api.get(`/stores/${slug}`);
    return response.data;
  }
};

export default storeService;
