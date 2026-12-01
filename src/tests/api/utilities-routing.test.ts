import { describe, it, expect, vi } from 'vitest';
import { utilitiesApi } from '../../api/utilities';
import { apiClient } from '../../api/axios';
vi.mock('../../api/axios', () => ({ apiClient: { get: vi.fn(), post: vi.fn() } }));
describe('shared billing API', () => {
  it('uses shared routes for catalogues and orders', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({data:[]});
    await utilitiesApi.getConfiguration('DATA');
    expect(apiClient.get).toHaveBeenLastCalledWith('/bills/utilities/configuration/DATA');
    await utilitiesApi.getVtpassServices('DATA');
    expect(apiClient.get).toHaveBeenLastCalledWith('/bills/utilities/services/DATA');
    await utilitiesApi.getVtpassOrderStatus('42');
    expect(apiClient.get).toHaveBeenLastCalledWith('/bills/utilities/orders/42');
    vi.mocked(apiClient.post).mockResolvedValue({data:{orderId:'42'}});
    const payload={type:'AIRTIME' as const,providerRevision:3,idempotencyKey:'stable-key',serviceID:'MTN',target:'08123456789',amount:10000};
    await utilitiesApi.createVtpassOrder(payload);
    expect(apiClient.post).toHaveBeenLastCalledWith('/bills/utilities/orders',payload);
  });
  it('does not fabricate services, prices or an empty history after API failure', async () => {
    vi.mocked(apiClient.get).mockRejectedValue(new Error('offline'));
    await expect(utilitiesApi.getVtpassServices('DATA')).rejects.toThrow('offline');
    await expect(utilitiesApi.getVtpassVariations('DATA','MTN')).rejects.toThrow('offline');
    await expect(utilitiesApi.getElectricityCatalogue()).rejects.toThrow('offline');
    await expect(utilitiesApi.getUserVtpassOrders()).rejects.toThrow('offline');
  });
});
