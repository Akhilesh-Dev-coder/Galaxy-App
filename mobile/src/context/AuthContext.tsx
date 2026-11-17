import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Storage } from '../utils/storage';
import {
  UserProfile,
  loginApi,
  registerApi,
  getMeApi,
} from '../api/auth.api';

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (phone: string, password: string) => Promise<void>;
  register: (data: {
    name: string;
    phone: string;
    password: string;
    businessName?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Restore session on app launch
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const savedToken = await Storage.getToken();
        const savedUser = await Storage.getUser<UserProfile>();

        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(savedUser);

          // Verify token validity with backend in the background
          try {
            const meRes = await getMeApi();
            if (meRes.user) {
              setUser(meRes.user);
              await Storage.setUser(meRes.user);
            }
          } catch (_verifyError) {
            // If token is expired or invalid on server, clear session
            await Storage.clearAll();
            setToken(null);
            setUser(null);
          }
        }
      } catch (err) {
        console.warn('Error restoring session:', err);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (phone: string, password: string): Promise<void> => {
    const response = await loginApi({ phone, password });
    await Storage.setToken(response.token);
    await Storage.setUser(response.user);
    setToken(response.token);
    setUser(response.user);
  };

  const register = async (data: {
    name: string;
    phone: string;
    password: string;
    businessName?: string;
  }): Promise<void> => {
    const response = await registerApi(data);
    await Storage.setToken(response.token);
    await Storage.setUser(response.user);
    setToken(response.token);
    setUser(response.user);
  };

  const logout = async (): Promise<void> => {
    await Storage.clearAll();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
