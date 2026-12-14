import { StyleProvider } from '@ant-design/cssinjs';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { type ReactNode, useEffect, useMemo, useState } from 'react';

import { getSystemTheme, useThemeMode } from '@/stores/theme.store';
import type { ResolvedTheme } from '@/types';

export interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const mode = useThemeMode();
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() => getSystemTheme());

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  const resolvedTheme: ResolvedTheme = mode === 'system' ? systemTheme : mode;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme);
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  const themeConfig = useMemo(
    () => ({
      algorithm: resolvedTheme === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      token: {
        colorPrimary: resolvedTheme === 'dark' ? '#3b82f6' : '#1677ff',
        colorBgContainer: resolvedTheme === 'dark' ? '#111827' : '#ffffff',
        colorBgElevated: resolvedTheme === 'dark' ? '#1e293b' : '#ffffff',
        colorBgLayout: resolvedTheme === 'dark' ? '#0b1120' : '#f8fafc',
        colorBorder: resolvedTheme === 'dark' ? '#1e293b' : '#e2e8f0',
        borderRadius: 8,
        fontFamily:
          "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
      },
    }),
    [resolvedTheme],
  );

  // `layer` puts antd's styles in the `antd` cascade layer (ordered in globals.css) so Tailwind
  // utilities, including responsive ones like `lg:hidden`, can override them.
  return (
    <StyleProvider layer>
      <ConfigProvider theme={themeConfig}>{children}</ConfigProvider>
    </StyleProvider>
  );
}
