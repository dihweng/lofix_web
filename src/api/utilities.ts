import { apiClient } from './axios';

export interface BillingConfiguration { vertical: UtilityCategory; provider: 'VTPASS' | 'BUYPOWER'; revision: number; environment: string; checkoutAvailable: boolean; unavailableReason?: string | null; }

export type UtilityCategory = 'AIRTIME' | 'DATA' | 'CABLE' | 'ELECTRICITY';

export interface VtpassService {
  serviceID: string;
  name: string;
  category?: string;
  image?: string;
  minimium_amount?: string | number;
  maximum_amount?: string | number;
}

export interface VtpassVariation {
  variation_code: string;
  name: string;
  variation_amount: string | number;
  fixedPrice?: string;
}

export interface VtpassVerifyPayload {
  type: 'ELECTRICITY' | 'CABLE';
  providerRevision: number;
  serviceID: string;
  target: string;
  meterType?: 'prepaid' | 'postpaid';
}

export interface VtpassVerifyResult {
  customerName?: string;
  customer_Name?: string;
  Customer_Name?: string;
  address?: string;
  currentBouquet?: string;
  dueDate?: string;
  verified: boolean;
  message?: string;
}

export interface CreateVtpassOrderPayload {
  providerRevision: number;
  idempotencyKey: string;
  type: UtilityCategory;
  serviceID: string;
  target: string; // meter number, phone, smartcard
  meterType?: 'prepaid' | 'postpaid';
  phone?: string; // contact phone for DATA/CABLE/ELECTRICITY
  amount?: number; // kobo integer (required for AIRTIME & ELECTRICITY, omitted for DATA & CABLE)
  variationCode?: string; // required for DATA & CABLE
  subscriptionType?: 'change' | 'renew'; // optional for CABLE
}

export interface ElectricityReceipt {
  receiptNumber?: string;
  customerName?: string;
  customerAddress?: string;
  units?: string;
  tariff?: number | string;
  taxAmount?: number | string; // kobo
  debtAmount?: number | string; // kobo
  tokenAmount?: number | string; // kobo
  fixedChargeAmount?: number | string; // kobo
  amountUnit?: string;
  currency?: string;
}

export interface ElectricityOrderInfo {
  customerName?: string;
  customerAddress?: string;
  meterNumber?: string;
  meterType?: string;
  serviceID?: string;
  receipt?: ElectricityReceipt | null;
}

export interface VtpassOrderResult {
  orderId: string;
  transactionId: number;
  amount: number; // kobo
  fee?: number; // kobo
  totalAmount?: number; // kobo
  electricity?: ElectricityOrderInfo | null;
  status: 'READY' | 'PENDING' | 'SUCCESS' | 'FAILED' | string;
  reference?: string;
  message?: string;
}

export interface VtpassOrderDetail {
  provider?: 'VTPASS' | 'BUYPOWER';
  environment?: string;
  orderId: string;
  transactionId: number;
  type: UtilityCategory | string;
  serviceID: string;
  serviceName?: string;
  target: string;
  phone?: string;
  amount: number; // kobo
  fee?: number; // kobo
  totalAmount?: number; // kobo
  electricity?: ElectricityOrderInfo | null;
  status: 'READY' | 'PENDING' | 'SUCCESS' | 'FAILED' | string;
  orderStatus?: 'PENDING' | 'COMPLETED' | 'NEEDS_SUPPORT';
  paymentStatus?: string;
  deliveryStatus?: string;
  message?: string;
  canRetry?: boolean;
  retryAfterSeconds?: number;
  requiresSupport?: boolean;
  supportReason?: 'TOKEN_MISSING' | 'DELIVERY_DELAYED' | 'DELIVERY_FAILED' | string;
  reference?: string;
  providerReference?: string;
  token?: string; // Generated electricity token e.g. "4829-1029-3829-4820"
  units?: string; // e.g. "48.5 kWh"
  responseDescription?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ElectricityState {
  code: string;
  name: string;
  providerIds: string[];
}

export interface ElectricityProvider {
  serviceID: string;
  name: string;
  stateCodes: string[];
  stateCount: number;
  available: boolean;
  unavailableReason?: string;
  coverageNote?: string;
}

export interface ElectricityCatalogue {
  states: ElectricityState[];
  providers: ElectricityProvider[];
  processor?: string;
  environment?: string;
  coverageNote?: string;
}

export const utilitiesApi = {
  getConfiguration: async (type: UtilityCategory): Promise<BillingConfiguration> => (await apiClient.get(`/bills/utilities/configuration/${type}`)).data,
  getElectricityCatalogue: async (): Promise<ElectricityCatalogue> => (await apiClient.get('/bills/utilities/electricity/catalogue')).data,
  getVtpassServices: async (type: UtilityCategory): Promise<VtpassService[]> => (await apiClient.get(`/bills/utilities/services/${type}`)).data,
  getVtpassVariations: async (type: 'DATA' | 'CABLE', serviceID: string): Promise<VtpassVariation[]> => (await apiClient.get(`/bills/utilities/variations/${type}/${encodeURIComponent(serviceID)}`)).data,

  // 3. Target verification: POST /bills/utilities/verify
  verifyVtpassTarget: async (payload: VtpassVerifyPayload): Promise<VtpassVerifyResult> => {
    const res = await apiClient.post<VtpassVerifyResult>('/bills/utilities/verify', payload);
    const data = res.data;
    const name = data.customerName || data.customer_Name || data.Customer_Name || 'Verified Account Holder';
    return { ...data, customerName: name, verified: data.verified !== false };
  },

  // 4. Create unpaid order: POST /bills/utilities/orders
  createVtpassOrder: async (payload: CreateVtpassOrderPayload): Promise<VtpassOrderResult> => {
    const res = await apiClient.post<VtpassOrderResult>('/bills/utilities/orders', payload);
    return res.data;
  },

  // 5. Track service delivery: GET /bills/utilities/orders/{orderId}
  getVtpassOrderStatus: async (orderId: string): Promise<VtpassOrderDetail> => {
    const res = await apiClient.get<VtpassOrderDetail>(`/bills/utilities/orders/${orderId}`);
    return res.data;
  },

  // 5b. Retry status check: POST /bills/utilities/orders/{orderId}/retry
  retryVtpassOrder: async (orderId: string): Promise<VtpassOrderDetail> => {
    const res = await apiClient.post<VtpassOrderDetail>(`/bills/utilities/orders/${orderId}/retry`, {});
    return res.data;
  },

  // 6. User order history: GET /bills/utilities/my-orders
  getUserVtpassOrders: async (): Promise<VtpassOrderDetail[]> => {
    const res = await apiClient.get<any[]>('/bills/utilities/my-orders');
    const rawList = Array.isArray(res.data) ? res.data : [];

    return rawList.map((item: any) => {
      const orderId =
        item.orderId ||
        item.order_id ||
        item.reference ||
        item.ref ||
        (item.id ? `${item.id}` : 'ORD-101');

      const transactionId = item.transactionId || item.transaction_id || item.id || 0;
      const type = item.type || item.category || item.bill_purchase?.type || 'BILL';

      const serviceID =
        item.serviceID ||
        item.service_id ||
        item.providerId ||
        item.provider_id ||
        item.serviceName ||
        item.description ||
        'Utility';

      const serviceName =
        item.serviceName ||
        item.service_name ||
        item.providerName ||
        item.provider_name ||
        item.name ||
        serviceID;

      const target =
        item.target ||
        item.accountNumber ||
        item.account_number ||
        item.phone ||
        item.bill_purchase?.target ||
        'Account';

      const amount = item.amount || item.amountKobo || (item.amountNaira ? item.amountNaira * 100 : 0);

      const status =
        item.status === 'SUCCESSFUL' || item.status === 'PAID' || item.status === 'COMPLETED'
          ? 'SUCCESS'
          : item.status === 'FAILED'
          ? 'FAILED'
          : item.status || 'PENDING';

      const token = item.token || item.bill_purchase?.token || item.details?.token;
      const units = item.units || item.bill_purchase?.units || item.details?.units;

      return {
        orderId,
        provider: item.provider,
        environment: item.environment,
        transactionId,
        type,
        serviceID,
        serviceName,
        target,
        phone: item.phone,
        amount,
        status,
        orderStatus: item.orderStatus,
        paymentStatus: item.paymentStatus || item.payment_status,
        deliveryStatus: item.deliveryStatus || item.delivery_status || status,
        message: item.message,
        canRetry: item.canRetry ?? item.can_retry,
        retryAfterSeconds: item.retryAfterSeconds ?? item.retry_after_seconds,
        requiresSupport: item.requiresSupport ?? item.requires_support,
        supportReason: item.supportReason || item.support_reason,
        reference: item.reference || item.ref,
        providerReference: item.providerReference || item.provider_reference || item.providerReferenceId,
        token,
        units,
        responseDescription: item.responseDescription || item.response_description,
        createdAt: item.createdAt || item.created_at || item.date,
      };
    });
  },
};
