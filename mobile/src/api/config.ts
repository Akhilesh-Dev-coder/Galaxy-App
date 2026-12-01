import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Resolves the backend API base URL.
 * Dynamically resolves the host computer's active Wi-Fi IP from Expo Go
 * so physical devices can seamlessly connect to port 5000.
 */
export const getApiBaseUrl = (): string => {
  // 1. Explicit env variable override (if defined and non-empty)
  if (process.env.EXPO_PUBLIC_API_URL && process.env.EXPO_PUBLIC_API_URL.trim()) {
    return process.env.EXPO_PUBLIC_API_URL.trim();
  }

  // 2. Extract host from Expo Constants
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).expoGoConfig?.debuggerHost ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
    (Constants as any).manifest?.debuggerHost ||
    (Constants as any).manifest?.hostUri;

  if (hostUri) {
    const ip = hostUri.split(':')[0];
    if (ip && ip !== 'localhost' && ip !== '127.0.0.1') {
      return `http://${ip}:5000/api`;
    }
  }

  // 3. Extract from linkingUri or experienceUrl (e.g. "exp://192.168.1.5:8081")
  const url = Constants.linkingUri || (Constants as any).experienceUrl;
  if (url && typeof url === 'string') {
    const match = url.match(/exp:\/\/([0-9]+\.[0-9]+\.[0-9]+\.[0-9]+)/);
    if (match && match[1]) {
      return `http://${match[1]}:5000/api`;
    }
  }

  // 4. Android emulator fallback (10.0.2.2 connects to host machine loopback)
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }

  return 'http://localhost:5000/api';
};

export const API_BASE_URL = getApiBaseUrl();
