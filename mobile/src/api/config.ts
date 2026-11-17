import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Resolves the backend API base URL.
 * When running in Expo Go on a physical Android device or emulator,
 * this automatically extracts the host machine's IP address.
 */
export const getApiBaseUrl = (): string => {
  // If explicitly specified in environment, use it
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // In Expo Go, hostUri contains the IP of the machine running Metro (e.g. 192.168.1.15:8081)
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    return `http://${ip}:5000/api`;
  }

  // Fallback for Android emulator
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }

  // Default fallback for web or iOS simulator
  return 'http://localhost:5000/api';
};

export const API_BASE_URL = getApiBaseUrl();
