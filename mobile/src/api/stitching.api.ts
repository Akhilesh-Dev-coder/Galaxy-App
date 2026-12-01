import { apiClient } from './client';
import { LocalStore } from '../utils/localStore';

export type GarmentType = 'blouse' | 'churidar' | 'dress' | 'saree_fall_pico' | 'other';

export type OrderStatus =
  | 'received'
  | 'cutting_done'
  | 'stitching_in_progress'
  | 'ready_for_collection'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'unpaid' | 'partial' | 'paid';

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
  advancePaid: number;
  pendingBalance: number;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  orderDate: string;
  expectedDeliveryDate: string;
  fabricDetails?: string;
  designNotes?: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderPayload {
  customerId: string;
  customerName: string;
  customerPhone: string;
  garmentType: GarmentType;
  garmentLabel?: string;
  quantity?: number;
  stitchingCharge: number;
  advancePaid?: number;
  paymentMethod?: 'cash' | 'upi' | 'card';
  expectedDeliveryDate: string;
  fabricDetails?: string;
  designNotes?: string;
}

export interface StitchingSummaryData {
  activeOrdersCount: number;
  inProgressCount: number;
  readyForCollectionCount: number;
  pendingBalanceTotal: number;
  overdueCount: number;
  stitchingIncomeToday: number;
}

export interface StitchingSummaryResponse {
  success: boolean;
  summary: StitchingSummaryData;
}

export const getStitchingSummaryApi = async (): Promise<StitchingSummaryResponse> => {
  try {
    return (await apiClient.get('/stitching-orders/summary')) as unknown as StitchingSummaryResponse;
  } catch (err) {
    const summary = await LocalStore.getStitchingSummary();
    return { success: true, summary };
  }
};

export const getStitchingOrdersApi = async (
  params?: Record<string, string>
): Promise<{ success: boolean; count: number; orders: StitchingOrderData[] }> => {
  try {
    return (await apiClient.get('/stitching-orders', { params })) as unknown as {
      success: boolean;
      count: number;
      orders: StitchingOrderData[];
    };
  } catch (err) {
    const orders = await LocalStore.getOrders(params);
    return { success: true, count: orders.length, orders };
  }
};

export const getStitchingOrderByIdApi = async (
  id: string
): Promise<{ success: boolean; order: StitchingOrderData }> => {
  try {
    return (await apiClient.get(`/stitching-orders/${id}`)) as unknown as {
      success: boolean;
      order: StitchingOrderData;
    };
  } catch (err) {
    const order = await LocalStore.getOrderById(id);
    if (!order) throw new Error('Order not found');
    return { success: true, order };
  }
};

export const createStitchingOrderApi = async (
  payload: CreateOrderPayload
): Promise<{ success: boolean; message: string; order: StitchingOrderData }> => {
  try {
    return (await apiClient.post('/stitching-orders', payload)) as unknown as {
      success: boolean;
      message: string;
      order: StitchingOrderData;
    };
  } catch (err) {
    const pendingBalance = Math.max(0, payload.stitchingCharge - (payload.advancePaid || 0));
    const newOrder: StitchingOrderData = {
      _id: `ord_${Date.now()}`,
      orderNumber: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerId: payload.customerId,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      garmentType: payload.garmentType,
      garmentLabel: payload.garmentLabel || 'Custom Garment',
      quantity: payload.quantity || 1,
      stitchingCharge: payload.stitchingCharge,
      advancePaid: payload.advancePaid || 0,
      pendingBalance,
      paymentStatus: pendingBalance === 0 ? 'paid' : payload.advancePaid ? 'partial' : 'unpaid',
      status: 'stitching_in_progress',
      orderDate: new Date().toISOString(),
      expectedDeliveryDate: payload.expectedDeliveryDate,
      fabricDetails: payload.fabricDetails,
      designNotes: payload.designNotes,
      ownerId: 'anu_owner',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await LocalStore.saveOrder(newOrder);
    return { success: true, message: 'Order created successfully', order: newOrder };
  }
};

export const updateOrderStatusApi = async (
  id: string,
  status: OrderStatus
): Promise<{ success: boolean; message: string; order: StitchingOrderData }> => {
  try {
    return (await apiClient.patch(`/stitching-orders/${id}/status`, { status })) as unknown as {
      success: boolean;
      message: string;
      order: StitchingOrderData;
    };
  } catch (err) {
    const order = await LocalStore.getOrderById(id);
    if (order) {
      order.status = status;
      order.updatedAt = new Date().toISOString();
      await LocalStore.saveOrder(order);
      return { success: true, message: 'Status updated', order };
    }
    throw err;
  }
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
  try {
    return (await apiClient.post(`/stitching-orders/${id}/payment`, data)) as unknown as {
      success: boolean;
      message: string;
      order: StitchingOrderData;
    };
  } catch (err) {
    const order = await LocalStore.getOrderById(id);
    if (order) {
      order.advancePaid = (order.advancePaid || 0) + data.amount;
      order.pendingBalance = Math.max(0, order.pendingBalance - data.amount);
      if (order.pendingBalance === 0) order.paymentStatus = 'paid';
      if (data.markDelivered) order.status = 'delivered';
      order.updatedAt = new Date().toISOString();
      await LocalStore.saveOrder(order);
      return { success: true, message: 'Payment recorded', order };
    }
    throw err;
  }
};

export const rescheduleOrderApi = async (
  id: string,
  data: {
    expectedDeliveryDate: string;
    notes?: string;
  }
): Promise<{ success: boolean; message: string; order: StitchingOrderData }> => {
  try {
    return (await apiClient.patch(`/stitching-orders/${id}/reschedule`, data)) as unknown as {
      success: boolean;
      message: string;
      order: StitchingOrderData;
    };
  } catch (err) {
    const order = await LocalStore.getOrderById(id);
    if (order) {
      order.expectedDeliveryDate = data.expectedDeliveryDate;
      if (data.notes) order.designNotes = `${order.designNotes || ''} • ${data.notes}`;
      order.updatedAt = new Date().toISOString();
      await LocalStore.saveOrder(order);
      return { success: true, message: 'Delivery date updated', order };
    }
    throw err;
  }
};
