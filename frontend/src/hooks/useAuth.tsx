import React, {  useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { User } from '../types';
import {AuthContext} from '../hooks/useAuthHook'

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored token on initial load
    const token = localStorage.getItem('auth_token');
    if (token) {
      apiService.setAuthToken(token);
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const userData = await apiService.getUserProfile();
      setUser(userData);
    } catch (error) {
      console.error('Failed to fetch user:', error);
      // Token might be invalid, remove it
      localStorage.removeItem('auth_token');
      apiService.setAuthToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (token: string) => {
    localStorage.setItem('auth_token', token);
    apiService.setAuthToken(token);
    await fetchUser();
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    apiService.setAuthToken(null);
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};