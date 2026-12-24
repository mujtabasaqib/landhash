import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { apiFetch } from '../services/api';

type User = { name: string };

type Auth = {
  token: string | null;
  user: User | null;
  login: (cnic: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<Auth>(null!);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    SecureStore.getItemAsync('token').then(setToken);
    SecureStore.getItemAsync('user').then((saved) => saved && setUser(JSON.parse(saved)));
  }, []);

  const login = async (cnic: string, password: string) => {
    const data = await apiFetch('/auth/login', { cnic, password });
    const nextUser = { name: data.user.name };
    await SecureStore.setItemAsync('token', data.token);
    await SecureStore.setItemAsync('user', JSON.stringify(nextUser));
    setToken(data.token);
    setUser(nextUser);
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('token');
    await SecureStore.deleteItemAsync('user');
    setToken(null);
    setUser(null);
  };

  return <AuthContext.Provider value={{ token, user, login, logout }}>{children}</AuthContext.Provider>;
}