import api from './api';

const listingService = {
  // Public: browse published listings from all sellers (marketplace)
  getPublicListings: async (params = {}) => {
    const response = await api.get('/listings', { params });
    return response.data;
  },

  // Get current user's listings
  getMyListings: async (params = {}) => {
    const response = await api.get('/listings/mine', { params, skipCache: true });
    return response.data;
  },

  // Upload a listing image file, returns { url }
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const response = await api.post('/listings/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Upload multiple listing image files at once, returns { url, urls }
  uploadImages: async (files) => {
    const formData = new FormData();
    files.forEach((f) => formData.append('images', f));
    const response = await api.post('/listings/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 300000
    });
    return response.data;
  },

  // Upload a listing audio file (e.g. producer beats), returns { url }
  uploadAudio: async (file) => {
    const formData = new FormData();
    formData.append('audio', file);
    const response = await api.post('/listings/upload-audio', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 300000
    });
    return response.data;
  },

  // Get listing categories (from categories table)
  getCategories: async () => {
    const response = await api.get('/listings/categories');
    return response.data;
  },

  // Public: get a single published/promoted listing by slug or id (product page)
  getPublicListing: async (slugOrId) => {
    const response = await api.get(`/listings/public/${encodeURIComponent(slugOrId)}`);
    return response.data;
  },

  // Get listing by ID
  getListingById: async (id) => {
    const response = await api.get(`/listings/${id}`);
    return response.data;
  },

  // Create listing
  createListing: async (data) => {
    const response = await api.post('/listings', data);
    return response.data;
  },

  // Update listing
  updateListing: async (id, data) => {
    const response = await api.put(`/listings/${id}`, data);
    return response.data;
  },

  // Delete listing
  deleteListing: async (id) => {
    const response = await api.delete(`/listings/${id}`);
    return response.data;
  }
};

export default listingService;
