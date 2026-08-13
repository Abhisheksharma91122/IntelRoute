'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';

export type UserRole = 'supplier' | 'driver' | 'consumer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
}

interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const storedToken = localStorage.getItem('intelroute_token');
      if (!storedToken) {
        setLoading(false);
        return;
      }
      setToken(storedToken);
      const res = await api.get('/auth/me');
      if (res.data.success) {
        setUser(res.data.data);
      }
    } catch (_err) {
      localStorage.removeItem('intelroute_token');
      localStorage.removeItem('intelroute_refresh_token');
      localStorage.removeItem('intelroute_user');
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { data, token: accessToken, refreshToken } = res.data;

      localStorage.setItem('intelroute_token', accessToken);
      if (refreshToken) {
        localStorage.setItem('intelroute_refresh_token', refreshToken);
      }
      localStorage.setItem('intelroute_user', JSON.stringify(data));

      setToken(accessToken);
      setUser(data);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/register', data);
      const { data: userData, token: accessToken, refreshToken } = res.data;

      localStorage.setItem('intelroute_token', accessToken);
      if (refreshToken) {
        localStorage.setItem('intelroute_refresh_token', refreshToken);
      }
      localStorage.setItem('intelroute_user', JSON.stringify(userData));

      setToken(accessToken);
      setUser(userData);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await api.post('/auth/logout');
    } catch (_err) {
      // Ignore network/server errors during logout
    } finally {
      localStorage.removeItem('intelroute_token');
      localStorage.removeItem('intelroute_refresh_token');
      localStorage.removeItem('intelroute_user');
      setUser(null);
      setToken(null);
      setLoading(false);
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
