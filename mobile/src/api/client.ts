import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, getApiBaseUrl } from './config';
import { Storage } from '../utils/storage';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Attach JWT token if available and sync dynamic host IP
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      config.baseURL = getApiBaseUrl();
      const token = await Storage.getToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (err) {
      console.warn('Failed to attach auth token:', err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Friendly error normalization
apiClient.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError<{ success?: boolean; message?: string }>) => {
    let friendlyMessage = 'An unexpected error occurred. Please try again.';

    if (!error.response) {
      if (error.code === 'ECONNABORTED') {
        friendlyMessage = 'The request took too long. Please check your connection and try again.';
      } else {
        friendlyMessage =
          'Cannot connect to the shop server. Please ensure your computer and phone are connected to the same Wi-Fi.';
      }
    } else if (error.response.data?.message) {
      friendlyMessage = error.response.data.message;
    } else if (error.response.status === 401) {
      friendlyMessage = 'Your session has expired. Please sign in again.';
    } else if (error.response.status === 404) {
      friendlyMessage = 'The requested information was not found.';
    } else if (error.response.status >= 500) {
      friendlyMessage = 'The server is temporarily busy. Please try again shortly.';
    }

    const enhancedError = new Error(friendlyMessage);
    (enhancedError as any).status = error.response?.status;
    (enhancedError as any).originalError = error;

    return Promise.reject(enhancedError);
  }
);
