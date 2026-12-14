import type { MenuProps } from 'antd';
import { Monitor, Moon, Sun } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Dropdown } from '@/components/ui/OverlayAndDisplay';
import { resolveThemeMode, useThemeMode, useThemeStore } from '@/stores/theme.store';
import type { ThemeMode } from '@/types';

const THEME_OPTIONS: { key: ThemeMode; label: string; icon: React.ReactNode }[] = [
  { key: 'light', label: 'Light', icon: <Sun className="h-4 w-4" aria-hidden="true" /> },
  { key: 'dark', label: 'Dark', icon: <Moon className="h-4 w-4" aria-hidden="true" /> },
  { key: 'system', label: 'System', icon: <Monitor className="h-4 w-4" aria-hidden="true" /> },
];

export function ThemeToggle() {
  const mode = useThemeMode();
  const setMode = useThemeStore((state) => state.setMode);
  const resolved = resolveThemeMode(mode);

  const items: MenuProps['items'] = THEME_OPTIONS.map((option) => ({
    key: option.key,
    icon: option.icon,
    label: (
      <span className={mode === option.key ? 'font-semibold text-[var(--color-primary)]' : ''}>
        {option.label}
      </span>
    ),
    onClick: () => {
      setMode(option.key);
    },
  }));

  return (
    <Dropdown menu={{ items, selectable: true, selectedKeys: [mode] }} trigger={['click']}>
      <Button
        variant="ghost"
        aria-label={`Switch theme (current: ${mode})`}
        icon={
          resolved === 'dark' ? (
            <Moon className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Sun className="h-4 w-4" aria-hidden="true" />
          )
        }
      />
    </Dropdown>
  );
}
