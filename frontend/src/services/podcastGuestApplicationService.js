import api from './api';

const podcastGuestApplicationService = {
  submitApplication: async (applicationData) => {
    const response = await api.post('/podcast-guest-applications', applicationData);
    return response;
  },
};

export default podcastGuestApplicationService;
