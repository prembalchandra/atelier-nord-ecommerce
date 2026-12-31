'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { UserProfile } from '@/types/order';
import { STRAPI_URL } from '@/lib/strapi';

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateLocalProfile: (patch: Partial<UserProfile>) => void;
}

const TOKEN_KEY = 'atelier_jwt';
const USER_KEY = 'atelier_user';

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      const savedUser = localStorage.getItem(USER_KEY);
      if (savedToken) setToken(savedToken);
      if (savedUser) setUser(JSON.parse(savedUser));
    } catch {
      // Ignore storage errors
    } finally {
      setIsLoading(false);
    }
  }, []);

  const persist = useCallback((nextToken: string | null, nextUser: UserProfile | null) => {
    setToken(nextToken);
    setUser(nextUser);
    try {
      if (nextToken) localStorage.setItem(TOKEN_KEY, nextToken);
      else localStorage.removeItem(TOKEN_KEY);
      if (nextUser) localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      else localStorage.removeItem(USER_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const login = useCallback(
    async (identifier: string, password: string) => {
      try {
        const res = await fetch(`${STRAPI_URL}/api/auth/local`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          return {
            ok: false,
            error: data?.error?.message || 'Unable to sign in. Please verify your credentials.',
          };
        }
        persist(data.jwt, data.user);
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'Authentication server is unreachable. Verify Strapi 5 is running.',
        };
      }
    },
    [persist],
  );

  const register = useCallback(
    async (payload: { fullName: string; email: string; password: string }) => {
      try {
        const res = await fetch(`${STRAPI_URL}/api/auth/local/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: payload.email.split('@')[0] + '_' + Math.floor(Math.random() * 900 + 100),
            email: payload.email,
            password: payload.password,
            fullName: payload.fullName,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          return {
            ok: false,
            error: data?.error?.message || 'Unable to create account.',
          };
        }
        persist(data.jwt, {
          ...data.user,
          fullName: data.user?.fullName || payload.fullName,
        });
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'Authentication server is unreachable. Verify Strapi 5 is running.',
        };
      }
    },
    [persist],
  );

  const logout = useCallback(() => {
    persist(null, null);
  }, [persist]);

  const updateLocalProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setUser((prev) => {
        if (!prev) return prev;
        const next = { ...prev, ...patch };
        try {
          localStorage.setItem(USER_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      login,
      register,
      logout,
      updateLocalProfile,
    }),
    [user, token, isLoading, login, register, logout, updateLocalProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
