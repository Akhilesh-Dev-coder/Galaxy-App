import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getCustomersApi,
  getCustomerByIdApi,
  createCustomerApi,
  updateCustomerApi,
  updateMeasurementsApi,
  CreateCustomerPayload,
  ICustomerMeasurements,
} from '../api/customer.api';

export const useCustomers = (search?: string) => {
  return useQuery({
    queryKey: ['customers', search || ''],
    queryFn: () => getCustomersApi(search),
  });
};

export const useCustomer = (id: string) => {
  return useQuery({
    queryKey: ['customer', id],
    queryFn: () => getCustomerByIdApi(id),
    enabled: !!id,
  });
};

export const useCreateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCustomerPayload) => createCustomerApi(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
};

export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateCustomerPayload> }) =>
      updateCustomerApi(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['customer', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
};

export const useUpdateMeasurements = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      measurements,
    }: {
      id: string;
      measurements: ICustomerMeasurements;
    }) => updateMeasurementsApi(id, measurements),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['customer', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
};
