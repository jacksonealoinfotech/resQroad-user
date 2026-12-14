import { Card as AntCard, type CardProps as AntCardProps } from 'antd';

import { cn } from '@/lib/utils';

export interface CardProps extends AntCardProps {
  /** When false the body has no padding (for lists and tables that run edge to edge). */
  padded?: boolean;
}

/** App card: responsive padding (see `.app-card` in globals.css) and never wider than its column. */
export function Card({ className, padded = true, ...props }: CardProps) {
  return (
    <AntCard
      className={cn(
        'app-card border border-[var(--color-border)] bg-[var(--color-bg-surface)] shadow-[var(--shadow-xs)]',
        !padded && 'app-card--flush',
        className,
      )}
      {...props}
    />
  );
}
