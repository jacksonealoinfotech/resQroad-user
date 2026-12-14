import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { APP_STORAGE_KEYS } from '@/constants/app.constants';
import type { ResolvedTheme, ThemeMode } from '@/types';

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

export function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function resolveThemeMode(mode: ThemeMode): ResolvedTheme {
  return mode === 'system' ? getSystemTheme() : mode;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'system',

      setMode: (mode) => {
        set({ mode });
      },

      toggleTheme: () => {
        const currentResolved = resolveThemeMode(get().mode);
        set({ mode: currentResolved === 'dark' ? 'light' : 'dark' });
      },
    }),
    {
      name: APP_STORAGE_KEYS.THEME,
      partialize: (state) => ({ mode: state.mode }),
    },
  ),
);

export const useThemeMode = () => useThemeStore((state) => state.mode);
