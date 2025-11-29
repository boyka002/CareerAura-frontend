import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import toast from 'react-hot-toast';
import { adminAuthService, AdminProfile } from '@/services/adminAuthService';
import { getStoredAdminToken, storeAdminToken, clearAdminToken } from '@/lib/adminAuth';

interface AdminAuthContextValue {
  token: string | null;
  admin: AdminProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

interface AdminAuthProviderProps {
  children: ReactNode;
}

export const AdminAuthProvider: React.FC<AdminAuthProviderProps> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initialize = async () => {
      const storedToken = getStoredAdminToken();
      if (!storedToken) {
        setLoading(false);
        return;
      }

      setToken(storedToken);
      try {
        const profile = await adminAuthService.fetchProfile();
        setAdmin(profile);
      } catch (error) {
        clearAdminToken();
        setToken(null);
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, []);

  const login = async (username: string, password: string) => {
    setLoading(true);
    try {
      const { token: loginToken } = await adminAuthService.login(username, password);
      storeAdminToken(loginToken);
      setToken(loginToken);
      const profile = await adminAuthService.fetchProfile();
      setAdmin(profile);
      toast.success('Admin login successful');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to login as admin');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    adminAuthService.logout();
    setToken(null);
    setAdmin(null);
    toast.success('Admin logged out');
  };

  return (
    <AdminAuthContext.Provider
      value={{
        token,
        admin,
        loading,
        isAuthenticated: !!token && !!admin,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = (): AdminAuthContextValue => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
