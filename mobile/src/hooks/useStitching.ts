import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getStitchingSummaryApi,
  getStitchingOrdersApi,
  getStitchingOrderByIdApi,
  createStitchingOrderApi,
  updateOrderStatusApi,
  recordOrderPaymentApi,
  rescheduleOrderApi,
  CreateOrderPayload,
  OrderStatus,
} from '../api/stitching.api';

export const useStitchingSummary = () => {
  return useQuery({
    queryKey: ['stitching-summary'],
    queryFn: getStitchingSummaryApi,
    refetchInterval: 30000, // Re-poll every 30s for live store counter updates
  });
};

export const useStitchingOrders = (params?: Record<string, string>) => {
  return useQuery({
    queryKey: ['stitching-orders', params || {}],
    queryFn: () => getStitchingOrdersApi(params),
  });
};

export const useStitchingOrder = (id: string) => {
  return useQuery({
    queryKey: ['stitching-order', id],
    queryFn: () => getStitchingOrderByIdApi(id),
    enabled: !!id,
  });
};

export const useCreateStitchingOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => createStitchingOrderApi(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stitching-orders'] });
      queryClient.invalidateQueries({ queryKey: ['stitching-summary'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      updateOrderStatusApi(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stitching-orders'] });
      queryClient.invalidateQueries({ queryKey: ['stitching-summary'] });
    },
  });
};

export const useRecordOrderPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: {
        amount: number;
        paymentMethod?: 'cash' | 'upi' | 'card';
        notes?: string;
        markDelivered?: boolean;
      };
    }) => recordOrderPaymentApi(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stitching-orders'] });
      queryClient.invalidateQueries({ queryKey: ['stitching-summary'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
};

export const useRescheduleOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      expectedDeliveryDate,
      notes,
    }: {
      id: string;
      expectedDeliveryDate: string;
      notes?: string;
    }) => rescheduleOrderApi(id, { expectedDeliveryDate, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stitching-orders'] });
      queryClient.invalidateQueries({ queryKey: ['stitching-summary'] });
    },
  });
};
