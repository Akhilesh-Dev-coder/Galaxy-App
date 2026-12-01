import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getProductsApi,
  getProductSummaryApi,
  getProductByIdApi,
  createProductApi,
  updateProductApi,
  adjustStockApi,
  deleteProductApi,
  CreateProductPayload,
  UpdateProductPayload,
  AdjustStockPayload,
} from '../api/product.api';

export const useProducts = (params?: {
  category?: string;
  search?: string;
  isLowStock?: string;
}) => {
  return useQuery({
    queryKey: ['products', params || {}],
    queryFn: () => getProductsApi(params),
  });
};

export const useProductSummary = () => {
  return useQuery({
    queryKey: ['product-summary'],
    queryFn: getProductSummaryApi,
    refetchInterval: 30000, // Re-poll every 30s for live inventory updates
  });
};

export const useProduct = (id: string) => {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => getProductByIdApi(id),
    enabled: !!id,
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateProductPayload) => createProductApi(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product-summary'] });
    },
  });
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateProductPayload }) =>
      updateProductApi(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['product', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product-summary'] });
    },
  });
};

export const useAdjustStock = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: AdjustStockPayload }) =>
      adjustStockApi(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['product', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product-summary'] });
    },
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteProductApi(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product-summary'] });
    },
  });
};
