import { apiClient } from './client';

export type GarmentType =
  | 'blouse'
  | 'churidar'
  | 'custom_dress'
  | 'kurti'
  | 'alteration'
  | 'other';

export type OrderStatus =
  | 'new_order'
  | 'measurements_taken'
  | 'stitching_in_progress'
  | 'ready_for_collection'
  | 'delivered';

export interface StitchingOrderData {
  _id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  garmentType: GarmentType;
  garmentLabel: string;
  quantity: number;
  stitchingCharge: number;
  totalAmount: number;
  fabricDetails?: string;
  designNotes?: string;
  measurements?: Record<string, any>;
  orderDate: string;
  expectedDeliveryDate: string;
  deliveredAt?: string;
  status: OrderStatus;
  advancePayment: number;
  remainingBalance: number;
  paymentStatus: 'pending' | 'partially_paid' | 'fully_paid';
  paymentHistory: Array<{
    amount: number;
    date: string;
    method: 'cash' | 'upi' | 'card';
    notes?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface StitchingSummaryData {
  stitchingIncomeToday: number;
  inProgressCount: number;
  readyForCollectionCount: number;
  pendingBalanceTotal: number;
  overdueCount: number;
  activeOrdersCount: number;
}

export interface CreateOrderPayload {
  customerId: string;
  garmentType: GarmentType;
  quantity?: number;
  stitchingCharge: number;
  expectedDeliveryDate: string;
  fabricDetails?: string;
  designNotes?: string;
  advancePayment?: number;
  paymentMethod?: 'cash' | 'upi' | 'card';
  measurements?: Record<string, any>;
}

export const getStitchingSummaryApi = async (): Promise<{
  success: boolean;
  summary: StitchingSummaryData;
}> => {
  return (await apiClient.get('/stitching-orders/summary')) as unknown as {
    success: boolean;
    summary: StitchingSummaryData;
  };
};

export const getStitchingOrdersApi = async (
  params?: Record<string, string>
): Promise<{ success: boolean; count: number; orders: StitchingOrderData[] }> => {
  return (await apiClient.get('/stitching-orders', { params })) as unknown as {
    success: boolean;
    count: number;
    orders: StitchingOrderData[];
  };
};

export const getStitchingOrderByIdApi = async (
  id: string
): Promise<{ success: boolean; order: StitchingOrderData }> => {
  return (await apiClient.get(`/stitching-orders/${id}`)) as unknown as {
    success: boolean;
    order: StitchingOrderData;
  };
};

export const createStitchingOrderApi = async (
  payload: CreateOrderPayload
): Promise<{ success: boolean; message: string; order: StitchingOrderData }> => {
  return (await apiClient.post('/stitching-orders', payload)) as unknown as {
    success: boolean;
    message: string;
    order: StitchingOrderData;
  };
};

export const updateOrderStatusApi = async (
  id: string,
  status: OrderStatus
): Promise<{ success: boolean; message: string; order: StitchingOrderData }> => {
  return (await apiClient.patch(`/stitching-orders/${id}/status`, { status })) as unknown as {
    success: boolean;
    message: string;
    order: StitchingOrderData;
  };
};

export const recordOrderPaymentApi = async (
  id: string,
  data: {
    amount: number;
    paymentMethod?: 'cash' | 'upi' | 'card';
    notes?: string;
    markDelivered?: boolean;
  }
): Promise<{ success: boolean; message: string; order: StitchingOrderData }> => {
  return (await apiClient.post(`/stitching-orders/${id}/payment`, data)) as unknown as {
    success: boolean;
    message: string;
    order: StitchingOrderData;
  };
};

export const rescheduleOrderApi = async (
  id: string,
  data: {
    expectedDeliveryDate: string;
    notes?: string;
  }
): Promise<{ success: boolean; message: string; order: StitchingOrderData }> => {
  return (await apiClient.patch(`/stitching-orders/${id}/reschedule`, data)) as unknown as {
    success: boolean;
    message: string;
    order: StitchingOrderData;
  };
};
