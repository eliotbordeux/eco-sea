'use client';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '@/lib/data';
import type { Profile } from '@/lib/types';

interface Ctx {
  user: Profile | null;
  loading: boolean;
  setUser: (p: Profile | null) => void;
  logout: () => Promise<void>;
}
const AuthCtx = createContext<Ctx>({ user: null, loading: true, setUser: () => {}, logout: async () => {} });
export const useAuth = () => useContext(AuthCtx);

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.getSession().then(setUser).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);
  const logout = useCallback(async () => { await api.signOut(); setUser(null); }, []);
  return <AuthCtx.Provider value={{ user, loading, setUser, logout }}>{children}</AuthCtx.Provider>;
}
