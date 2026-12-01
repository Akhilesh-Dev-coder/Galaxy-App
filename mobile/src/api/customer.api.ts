import { apiClient } from './client';
import { LocalStore } from '../utils/localStore';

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
  try {
    return (await apiClient.get('/customers', { params })) as unknown as CustomersListResponse;
  } catch (err) {
    const customers = await LocalStore.getCustomers(search);
    return {
      success: true,
      total: customers.length,
      page: 1,
      totalPages: 1,
      customers,
    };
  }
};

export const getCustomerByIdApi = async (id: string): Promise<CustomerDetailResponse> => {
  try {
    return (await apiClient.get(`/customers/${id}`)) as unknown as CustomerDetailResponse;
  } catch (err) {
    const customer = await LocalStore.getCustomerById(id);
    if (!customer) throw new Error('Customer not found');
    return { success: true, customer };
  }
};

export const createCustomerApi = async (
  payload: CreateCustomerPayload
): Promise<{ success: boolean; message: string; customer: CustomerData }> => {
  try {
    return (await apiClient.post('/customers', payload)) as unknown as {
      success: boolean;
      message: string;
      customer: CustomerData;
    };
  } catch (err) {
    const newCustomer: CustomerData = {
      _id: `cust_${Date.now()}`,
      name: payload.name,
      phone: payload.phone,
      address: payload.address,
      notes: payload.notes,
      measurements: payload.measurements,
      totalOrdersCount: 0,
      totalSpent: 0,
      pendingBalance: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await LocalStore.saveCustomer(newCustomer);
    return { success: true, message: 'Customer saved successfully', customer: newCustomer };
  }
};

export const updateCustomerApi = async (
  id: string,
  payload: Partial<CreateCustomerPayload>
): Promise<{ success: boolean; message: string; customer: CustomerData }> => {
  try {
    return (await apiClient.put(`/customers/${id}`, payload)) as unknown as {
      success: boolean;
      message: string;
      customer: CustomerData;
    };
  } catch (err) {
    const existing = await LocalStore.getCustomerById(id);
    if (!existing) throw new Error('Customer not found');
    const updated: CustomerData = {
      ...existing,
      ...payload,
      updatedAt: new Date().toISOString(),
    };
    await LocalStore.saveCustomer(updated);
    return { success: true, message: 'Customer updated', customer: updated };
  }
};

export const updateMeasurementsApi = async (
  id: string,
  measurements: ICustomerMeasurements
): Promise<{ success: boolean; message: string; measurements: ICustomerMeasurements }> => {
  try {
    return (await apiClient.put(`/customers/${id}/measurements`, measurements)) as unknown as {
      success: boolean;
      message: string;
      measurements: ICustomerMeasurements;
    };
  } catch (err) {
    const existing = await LocalStore.getCustomerById(id);
    if (existing) {
      existing.measurements = measurements;
      existing.updatedAt = new Date().toISOString();
      await LocalStore.saveCustomer(existing);
    }
    return { success: true, message: 'Measurements saved', measurements };
  }
};
