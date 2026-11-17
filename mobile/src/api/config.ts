import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Resolves the backend API base URL.
 * Automatically tries EXPO_PUBLIC_API_URL, then Expo debugger host, then your Wi-Fi IP.
 */
export const getApiBaseUrl = (): string => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  const host =
    Constants.expoConfig?.hostUri ||
    (Constants as any).expoGoConfig?.debuggerHost ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost;

  if (host) {
    const ip = host.split(':')[0];
    return `http://${ip}:5000/api`;
  }

  // Fallback for Android emulator
  if (Platform.OS === 'android') {
    return 'http://192.168.1.36:5000/api';
  }

  return 'http://192.168.1.36:5000/api';
};

export const API_BASE_URL = getApiBaseUrl();
