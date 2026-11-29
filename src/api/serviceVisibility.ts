import { apiClient } from './axios';
export interface ServiceVisibility {
  cleaning: boolean;
  apartments: boolean;
  bills: boolean;
}
export const DEFAULT_SERVICE_VISIBILITY: ServiceVisibility = { cleaning: true, apartments: false, bills: false };
export const serviceVisibilityApi = {
  get: async (): Promise<ServiceVisibility> => {
    const { data } = await apiClient.get('/site/services');
    return {
      cleaning: typeof data?.cleaning === 'boolean' ? data.cleaning : true,
      apartments: data?.apartments === true,
      bills: data?.bills === true,
    };
  },
};
