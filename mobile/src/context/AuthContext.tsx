import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { apiFetch } from '../services/api';

type Auth = { token: string | null; login: (cnic: string, password: string) => Promise<void>; logout: () => Promise<void>;};

const AuthContext = createContext<Auth>(null!);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    SecureStore.getItemAsync('token').then(setToken);
    //SecureStore.deleteItemAsync('token');
  }, []);

  const login = async (cnic: string, password: string) => {
    const data = await apiFetch('/auth/login', { cnic, password });
    await SecureStore.setItemAsync('token', data.token);
    setToken(data.token);
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('token');
    setToken(null);
  };

  return <AuthContext.Provider value={{ token, login, logout }}>{children}</AuthContext.Provider>;
}