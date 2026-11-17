import { apiClient } from './client';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  businessName: string;
  role: 'owner' | 'staff';
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: UserProfile;
}

export interface MeResponse {
  success: boolean;
  user: UserProfile;
}

export interface HealthResponse {
  success: boolean;
  message: string;
  timestamp: string;
  uptime: number;
  database: {
    status: 'connected' | 'disconnected';
    isReady: boolean;
  };
}

export const checkHealthApi = async (): Promise<HealthResponse> => {
  return (await apiClient.get('/health')) as unknown as HealthResponse;
};

export const loginApi = async (credentials: {
  phone: string;
  password: string;
}): Promise<AuthResponse> => {
  return (await apiClient.post('/auth/login', credentials)) as unknown as AuthResponse;
};

export const registerApi = async (data: {
  name: string;
  phone: string;
  password: string;
  businessName?: string;
}): Promise<AuthResponse> => {
  return (await apiClient.post('/auth/register', data)) as unknown as AuthResponse;
};

export const getMeApi = async (): Promise<MeResponse> => {
  return (await apiClient.get('/auth/me')) as unknown as MeResponse;
};
