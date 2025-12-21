import { MobileAppSpec } from '../../../../types/mobile';

export function generateReactNativeAuthContext(_spec: MobileAppSpec): string {
  return `import React, { createContext, useState, useEffect, useContext } from 'react';
import AuthService from '../services/AuthService';
import { OdooCredentials } from '../services/OdooClient';

interface AuthContextData {
  user: OdooCredentials | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<OdooCredentials | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const currentUser = await AuthService.getCurrentUser();
      setUser(currentUser);
    } finally {
      setLoading(false);
    }
  }

  async function login(username: string, password: string) {
    const credentials = await AuthService.login(username, password);
    setUser(credentials);
  }

  async function logout() {
    await AuthService.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  return useContext(AuthContext);
}`;
}
