import { Button as AntButton, type ButtonProps as AntButtonProps } from 'antd';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type AppButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

export interface ButtonProps extends Omit<AntButtonProps, 'type' | 'variant' | 'color'> {
  variant?: AppButtonVariant;
  children?: ReactNode;
}

const VARIANT_CONFIG: Record<
  AppButtonVariant,
  { type: AntButtonProps['type']; danger?: boolean; className?: string }
> = {
  primary: { type: 'primary' },
  secondary: {
    type: 'default',
    className:
      'bg-[var(--color-bg-muted)] border-transparent hover:border-[var(--color-border-strong)]',
  },
  outline: { type: 'default' },
  ghost: { type: 'text' },
  danger: { type: 'primary', danger: true },
};

export function Button({ variant = 'primary', className, children, ...props }: ButtonProps) {
  const config = VARIANT_CONFIG[variant];

  return (
    <AntButton
      type={config.type}
      danger={config.danger}
      className={cn('font-medium shadow-none', config.className, className)}
      {...props}
    >
      {children}
    </AntButton>
  );
}
