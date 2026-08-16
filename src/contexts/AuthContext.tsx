import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserPreferences } from '../types';
import { apiAuth, getStoredToken, setStoredToken, removeStoredToken } from '../services/api';

interface AuthContextType {
  user: User | null;
  preferences: UserPreferences | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string) => Promise<void>;
  demoLogin: (role?: 'user' | 'admin') => Promise<void>;
  logout: () => void;
  updateProfile: (data: { name?: string; profile_image?: string }) => Promise<void>;
  updatePreferences: (data: Partial<UserPreferences>) => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchCurrentUser = async () => {
    const token = getStoredToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const res = await apiAuth.getMe();
      setUser(res.user);
      setPreferences(res.preferences);
    } catch (err) {
      console.warn('Session expired or invalid, clearing credentials:', err);
      removeStoredToken();
      setUser(null);
      setPreferences(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      const res = await apiAuth.login({ email, password: pass });
      setStoredToken(res.token);
      setUser(res.user);
      setPreferences(res.preferences);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, pass: string) => {
    setIsLoading(true);
    try {
      const res = await apiAuth.register({ name, email, password: pass });
      setStoredToken(res.token);
      setUser(res.user);
      setPreferences(res.preferences);
    } finally {
      setIsLoading(false);
    }
  };

  const demoLogin = async (role: 'user' | 'admin' = 'user') => {
    setIsLoading(true);
    try {
      const res = await apiAuth.demoLogin(role);
      setStoredToken(res.token);
      setUser(res.user);
      setPreferences(res.preferences);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    removeStoredToken();
    setUser(null);
    setPreferences(null);
    apiAuth.logout().catch(() => {});
  };

  const updateProfile = async (data: { name?: string; profile_image?: string }) => {
    const res = await apiAuth.updateProfile(data);
    setUser(res.user);
  };

  const updatePreferences = async (data: Partial<UserPreferences>) => {
    const res = await apiAuth.updatePreferences(data);
    setPreferences(res.preferences);
  };

  const refreshUserData = async () => {
    await fetchCurrentUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        preferences,
        isLoading,
        isAuthenticated: Boolean(user),
        login,
        register,
        demoLogin,
        logout,
        updateProfile,
        updatePreferences,
        refreshUserData,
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
