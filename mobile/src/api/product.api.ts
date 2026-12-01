import { apiClient } from './client';
import { LocalStore } from '../utils/localStore';

export type ProductCategory =
  | 'kurti'
  | 'saree'
  | 'dress'
  | 'nightwear'
  | 'bottoms'
  | 'dupatta'
  | 'accessory'
  | 'other';

export interface ProductData {
  _id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  costPrice: number;
  sellingPrice: number;
  stockQuantity: number;
  lowStockThreshold: number;
  sizes: string[];
  color?: string;
  fabric?: string;
  description?: string;
  ownerId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductPayload {
  name: string;
  category?: ProductCategory;
  costPrice?: number;
  sellingPrice: number;
  stockQuantity?: number;
  lowStockThreshold?: number;
  sizes?: string[];
  color?: string;
  fabric?: string;
  description?: string;
}

export interface UpdateProductPayload {
  name?: string;
  category?: ProductCategory;
  costPrice?: number;
  sellingPrice?: number;
  stockQuantity?: number;
  lowStockThreshold?: number;
  sizes?: string[];
  color?: string;
  fabric?: string;
  description?: string;
  isActive?: boolean;
}

export interface AdjustStockPayload {
  action: 'increment' | 'decrement' | 'set';
  quantity: number;
  reason?: string;
}

export interface ProductSummary {
  totalProductsCount: number;
  totalPiecesInStock: number;
  totalCostValuation: number;
  totalRetailValuation: number;
  potentialProfit: number;
  lowStockCount: number;
}

export interface ProductsListResponse {
  success: boolean;
  count: number;
  products: ProductData[];
}

export interface ProductSummaryResponse {
  success: boolean;
  summary: ProductSummary;
}

export interface ProductDetailResponse {
  success: boolean;
  product: ProductData;
}

export interface AdjustStockResponse {
  success: boolean;
  message: string;
  product: ProductData;
  isLowStock: boolean;
}

export const getProductsApi = async (params?: {
  category?: string;
  search?: string;
  isLowStock?: string;
}): Promise<ProductsListResponse> => {
  const queryParams: Record<string, string> = {};
  if (params?.category && params.category !== 'all') {
    queryParams.category = params.category;
  }
  if (params?.search && params.search.trim()) {
    queryParams.search = params.search.trim();
  }
  if (params?.isLowStock === 'true') {
    queryParams.isLowStock = 'true';
  }
  try {
    return (await apiClient.get('/products', {
      params: queryParams,
    })) as unknown as ProductsListResponse;
  } catch (err) {
    const products = await LocalStore.getProducts(params);
    return { success: true, count: products.length, products };
  }
};

export const getProductSummaryApi = async (): Promise<ProductSummaryResponse> => {
  try {
    return (await apiClient.get('/products/summary')) as unknown as ProductSummaryResponse;
  } catch (err) {
    const summary = await LocalStore.getProductSummary();
    return { success: true, summary };
  }
};

export const getProductByIdApi = async (id: string): Promise<ProductDetailResponse> => {
  try {
    return (await apiClient.get(`/products/${id}`)) as unknown as ProductDetailResponse;
  } catch (err) {
    const products = await LocalStore.getProducts();
    const product = products.find((p) => p._id === id);
    if (!product) throw new Error('Product not found');
    return { success: true, product };
  }
};

export const createProductApi = async (
  payload: CreateProductPayload
): Promise<{ success: boolean; message: string; product: ProductData }> => {
  try {
    return (await apiClient.post('/products', payload)) as unknown as {
      success: boolean;
      message: string;
      product: ProductData;
    };
  } catch (err) {
    const categoryLabels: Record<ProductCategory, string> = {
      kurti: 'Kurti / Top',
      saree: 'Saree',
      dress: 'Dress / Gown',
      nightwear: 'Nightwear',
      bottoms: 'Bottoms',
      dupatta: 'Dupatta',
      accessory: 'Accessory',
      other: 'Other',
    };
    const cat = payload.category || 'kurti';
    const newProduct: ProductData = {
      _id: `prod_${Date.now()}`,
      sku: `${cat.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      name: payload.name,
      category: cat,
      categoryLabel: categoryLabels[cat] || 'Garment',
      costPrice: payload.costPrice || 0,
      sellingPrice: payload.sellingPrice,
      stockQuantity: payload.stockQuantity || 1,
      lowStockThreshold: payload.lowStockThreshold || 3,
      sizes: payload.sizes || ['Free Size'],
      color: payload.color,
      fabric: payload.fabric,
      description: payload.description,
      ownerId: 'anu_owner',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await LocalStore.saveProduct(newProduct);
    return { success: true, message: 'Garment added to stock', product: newProduct };
  }
};

export const updateProductApi = async (
  id: string,
  payload: UpdateProductPayload
): Promise<{ success: boolean; message: string; product: ProductData }> => {
  try {
    return (await apiClient.patch(`/products/${id}`, payload)) as unknown as {
      success: boolean;
      message: string;
      product: ProductData;
    };
  } catch (err) {
    const products = await LocalStore.getProducts();
    const existing = products.find((p) => p._id === id);
    if (!existing) throw new Error('Product not found');
    const updated: ProductData = {
      ...existing,
      ...payload,
      updatedAt: new Date().toISOString(),
    };
    await LocalStore.saveProduct(updated);
    return { success: true, message: 'Product updated', product: updated };
  }
};

export const adjustStockApi = async (
  id: string,
  payload: AdjustStockPayload
): Promise<AdjustStockResponse> => {
  try {
    return (await apiClient.patch(`/products/${id}/stock`, payload)) as unknown as AdjustStockResponse;
  } catch (err) {
    const updated = await LocalStore.adjustProductStock(id, payload.action, payload.quantity);
    if (!updated) throw new Error('Product not found');
    return {
      success: true,
      message: `Stock updated to ${updated.stockQuantity} pieces`,
      product: updated,
      isLowStock: updated.stockQuantity <= updated.lowStockThreshold,
    };
  }
};

export const deleteProductApi = async (
  id: string
): Promise<{ success: boolean; message: string }> => {
  try {
    return (await apiClient.delete(`/products/${id}`)) as unknown as {
      success: boolean;
      message: string;
    };
  } catch (err) {
    const products = await LocalStore.getProducts();
    const existing = products.find((p) => p._id === id);
    if (existing) {
      existing.isActive = false;
      await LocalStore.saveProduct(existing);
    }
    return { success: true, message: 'Garment removed from inventory' };
  }
};
