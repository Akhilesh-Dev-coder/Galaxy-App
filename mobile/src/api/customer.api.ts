import { apiClient } from './client';

export interface IBlouseMeasurements {
  length?: number;
  chest?: number;
  waist?: number;
  shoulder?: number;
  sleeveLength?: number;
  sleeveRound?: number;
  frontNeck?: number;
  backNeck?: number;
  armHole?: number;
  apexPoint?: number;
  notes?: string;
}

export interface IChuridarMeasurements {
  topLength?: number;
  chest?: number;
  waist?: number;
  hip?: number;
  shoulder?: number;
  sleeveLength?: number;
  sleeveRound?: number;
  bottomLength?: number;
  bottomWaist?: number;
  ankleRound?: number;
  notes?: string;
}

export interface ICustomerMeasurements {
  blouse?: IBlouseMeasurements;
  churidar?: IChuridarMeasurements;
  generalNotes?: string;
  updatedAt?: string;
}

export interface CustomerData {
  _id: string;
  name: string;
  phone: string;
  address?: string;
  notes?: string;
  measurements?: ICustomerMeasurements;
  totalOrdersCount: number;
  totalSpent: number;
  pendingBalance: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerPayload {
  name: string;
  phone: string;
  address?: string;
  notes?: string;
  measurements?: ICustomerMeasurements;
}

export interface CustomersListResponse {
  success: boolean;
  total: number;
  page: number;
  totalPages: number;
  customers: CustomerData[];
}

export interface CustomerDetailResponse {
  success: boolean;
  customer: CustomerData;
}

export const getCustomersApi = async (search?: string): Promise<CustomersListResponse> => {
  const params: Record<string, string> = {};
  if (search && search.trim()) {
    params.search = search.trim();
  }
  return (await apiClient.get('/customers', { params })) as unknown as CustomersListResponse;
};

export const getCustomerByIdApi = async (id: string): Promise<CustomerDetailResponse> => {
  return (await apiClient.get(`/customers/${id}`)) as unknown as CustomerDetailResponse;
};

export const createCustomerApi = async (
  payload: CreateCustomerPayload
): Promise<{ success: boolean; message: string; customer: CustomerData }> => {
  return (await apiClient.post('/customers', payload)) as unknown as {
    success: boolean;
    message: string;
    customer: CustomerData;
  };
};

export const updateCustomerApi = async (
  id: string,
  payload: Partial<CreateCustomerPayload>
): Promise<{ success: boolean; message: string; customer: CustomerData }> => {
  return (await apiClient.put(`/customers/${id}`, payload)) as unknown as {
    success: boolean;
    message: string;
    customer: CustomerData;
  };
};

export const updateMeasurementsApi = async (
  id: string,
  measurements: ICustomerMeasurements
): Promise<{ success: boolean; message: string; measurements: ICustomerMeasurements }> => {
  return (await apiClient.put(`/customers/${id}/measurements`, measurements)) as unknown as {
    success: boolean;
    message: string;
    measurements: ICustomerMeasurements;
  };
};
