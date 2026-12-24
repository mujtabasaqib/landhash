import { useCallback, useEffect, useState } from 'react';
import { router } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from './api';

export type Parcel = {
  id: number; khasraNumber: string; khataNumber: string; khewatNumber: string | null;
  mauza: string; tehsil: string; district: string; area: string; areaUnit: string;
  landUse: string | null; status: string;
};

export function useParcels() {
  const { token, logout } = useAuth();
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/users/my-parcels', undefined, token);
      setParcels(data.parcels);
    } catch (e: any) {
      if (e.status === 401) {
        await logout();
        router.replace('/login');
      } else setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  return { parcels, loading, error, load, token };
}