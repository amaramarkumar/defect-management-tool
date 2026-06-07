import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserDTO } from '../types/user';
import { api } from '../services/api';

interface AuthContextProps {
  user: UserDTO | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  register: (username: string, email: string, password: string, firstName: string, lastName: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check if there's a token in localStorage and try to get user info
    const token = localStorage.getItem('token');
    if (token) {
      // Set the token in axios default headers
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Fetch user info (we don't have an endpoint for this yet, but we can decode the token or call an endpoint)
      // For now, we'll just set loading to false and assume the user is authenticated
      // In a real app, we would call an endpoint like /api/users/me
      setLoading(false);
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const response = await api.post('/api/auth/login', { username, password });
      const { accessToken } = response.data;
      localStorage.setItem('token', accessToken);
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      // Fetch user info (we'll assume we have an endpoint for this)
      // For now, we'll create a dummy user from the token or make a request
      // We'll just set the user to a dummy object with the username
      setUser({ id: 1, username, email: '', firstName: '', lastName: '', createdDate: new Date(), updatedDate: new Date() } as UserDTO);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const register = async (username: string, email: string, password: string, firstName: string, lastName: string) => {
    try {
      // We don't have a register endpoint in the user-service yet, but we can use the auth-service register endpoint
      // The auth-service register endpoint currently only takes username and password (and uses username as email)
      // We'll need to update the auth-service to accept more fields, but for now we'll just use the existing endpoint
      await api.post('/api/auth/register', { username, password }); // Note: this uses username as email in the auth-service
      // After registering, we can log in
      await login(username, password);
    } catch (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};