import { config } from '@/config';
import { COOKIE_KEYS, STORAGE_KEYS } from '@/constants';
import type { User } from '@/types';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

function nowMs() {
  return Date.now();
}

function daysToMs(days: number) {
  return Math.max(0, days) * 24 * 60 * 60 * 1000;
}

function setCookie(name: string, value: string, maxAgeSeconds: number) {
  if (typeof document === 'undefined') return;
  const maxAge = Math.max(0, Math.floor(maxAgeSeconds));
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; samesite=lax`;
}

function clearCookie(name: string) {
  setCookie(name, '', 0);
}

interface AuthStore {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  tempToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (user: User, token: string) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setToken: (token: string) => void;
  setTempToken: (token: string) => void;
  clearTempToken: () => void;
  setUser: (user: User) => void;
  setLoading: (loading: boolean) => void;
  invalidateAuthState: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      refreshToken: null,
      tempToken: null,
      isAuthenticated: false,
      isLoading: false,

      login: (user: User, token: string) =>
        set({ user, token, isAuthenticated: true, isLoading: false }),

      setTokens: (accessToken: string, refreshToken: string) => {
        setCookie(
          COOKIE_KEYS.ACCESS_TOKEN,
          accessToken,
          config.auth.accessTokenExpiresDays * 24 * 60 * 60
        );
        setCookie(
          COOKIE_KEYS.REFRESH_TOKEN,
          refreshToken,
          config.auth.refreshTokenExpiresDays * 24 * 60 * 60
        );

        set({ token: accessToken, refreshToken, isAuthenticated: true, isLoading: false });
      },

      setToken: (token: string) => {
        setCookie(
          COOKIE_KEYS.ACCESS_TOKEN,
          token,
          config.auth.accessTokenExpiresDays * 24 * 60 * 60
        );
        set({ token });
      },

      setTempToken: (token: string) => {
        const tempExpiresAt = nowMs() + daysToMs(1);
        localStorage.setItem(STORAGE_KEYS.TEMP_TOKEN, token);
        localStorage.setItem(STORAGE_KEYS.TEMP_TOKEN_EXPIRES_AT, String(tempExpiresAt));
        set({ tempToken: token });
      },

      clearTempToken: () => {
        localStorage.removeItem(STORAGE_KEYS.TEMP_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.TEMP_TOKEN_EXPIRES_AT);
        set({ tempToken: null });
      },

      setUser: (user: User) => set({ user }),

      setLoading: (isLoading: boolean) => set({ isLoading }),

      invalidateAuthState: () => {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      logout: () => {
        localStorage.removeItem(STORAGE_KEYS.TEMP_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.TEMP_TOKEN_EXPIRES_AT);

        clearCookie(COOKIE_KEYS.ACCESS_TOKEN);
        clearCookie(COOKIE_KEYS.REFRESH_TOKEN);

        set({
          user: null,
          token: null,
          refreshToken: null,
          tempToken: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },
    }),
    {
      name: 'auth_store',
      partialize: (state) => ({
        user: state.user,
        tempToken: state.tempToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
