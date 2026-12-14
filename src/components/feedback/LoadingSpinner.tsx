import { Spin } from 'antd';
import { Loader2 } from 'lucide-react';

import { cn } from '@/lib/utils';

export interface LoadingSpinnerProps {
  label?: string;
  fullScreen?: boolean;
  size?: 'small' | 'default' | 'large';
  className?: string;
}

export function LoadingSpinner({
  label = 'Loading...',
  fullScreen = false,
  size = 'large',
  className,
}: LoadingSpinnerProps) {
  const iconSize = size === 'small' ? 16 : size === 'default' ? 24 : 32;

  return (
    <output
      aria-live="polite"
      aria-label={label}
      className={cn(
        'flex flex-col items-center justify-center gap-3 text-[var(--color-text-secondary)]',
        fullScreen ? 'min-h-screen w-full bg-[var(--color-bg-canvas)]' : 'py-12',
        className,
      )}
    >
      <Spin
        size={size}
        indicator={<Loader2 size={iconSize} className="animate-spin text-[var(--color-primary)]" />}
      />
      {label ? <span className="text-sm font-medium">{label}</span> : null}
    </output>
  );
}
