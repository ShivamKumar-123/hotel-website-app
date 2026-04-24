import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { api, clearStoredTokens, loadAccessToken, loadRefreshToken, saveTokens } from '../api/client';
import type { AuthTokens, User } from '../types/api';

type AuthState = {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
};

type RegisterPayload = {
  username: string;
  email: string;
  password: string;
  password_confirm: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  const refreshMe = useCallback(async () => {
    const access = await loadAccessToken();
    if (!access) {
      setUser(null);
      return;
    }
    try {
      const { data } = await api.get<User>('/auth/me/');
      setUser(data);
    } catch {
      setUser(null);
      await clearStoredTokens();
    }
  }, []);

  useEffect(() => {
    (async () => {
      const refresh = await loadRefreshToken();
      if (!refresh) {
        setReady(true);
        return;
      }
      await refreshMe();
      setReady(true);
    })();
  }, [refreshMe]);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post<AuthTokens>('/auth/token/', { email, password });
    await saveTokens(data.access, data.refresh);
    setUser(data.user);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    await api.post('/auth/register/', payload);
    await login(payload.email, payload.password);
  }, [login]);

  const logout = useCallback(async () => {
    await clearStoredTokens();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, ready, login, register, logout, refreshMe }),
    [user, ready, login, register, logout, refreshMe]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
