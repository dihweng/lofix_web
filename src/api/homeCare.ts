import { apiClient } from './axios';
export const tradeNames = { PLUMBING: 'Plumbing', ELECTRICAL: 'Electrical repairs', CARPENTRY: 'Carpentry & woodwork', WELDING: 'Welding & metal repairs' };
export type Trade = keyof typeof tradeNames;
export type ServiceState = 'HIDDEN' | 'COMING_SOON' | 'AVAILABLE';
export interface CareService { trade: Trade; title: string; state: ServiceState }
export interface CareRequest { id: number; trade: Trade; status: string; intakeState: ServiceState; area: string; address: string; phone: string; description: string; revision: number; scheduledAt?: string; assignedAccountId?: number; createdAt: string; agent?: { firstName: string; lastName: string } }
export interface CareEvent { id: number; action: string; note: string; createdAt: string }
export const homeCareApi = {
  services: async (): Promise<CareService[]> => (await apiClient.get('/home-care/services')).data,
  create: async (body: { trade: Trade; submissionId: string; area: string; address: string; phone: string; description: string; consent: boolean }): Promise<CareRequest> => (await apiClient.post('/home-care/requests', body)).data,
  mine: async (offset = 0): Promise<{ items: CareRequest[]; total: number }> => (await apiClient.get('/home-care/requests', { params: { limit: 20, offset } })).data,
  detail: async (id: number): Promise<{ request: CareRequest; events: CareEvent[] }> => (await apiClient.get(`/home-care/requests/${id}`)).data,
  cancel: async (request: CareRequest) => (await apiClient.post(`/home-care/requests/${request.id}/actions`, { action: 'CANCEL', revision: request.revision })).data,
};
