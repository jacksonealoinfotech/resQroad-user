import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';

import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

export interface StatCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  subtitle?: string;
  className?: string;
}

export function StatCard({ title, value, icon, trend, subtitle, className }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      <Card className={cn('h-full', className)}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
              {title}
            </p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
              {value}
            </p>
          </div>
          {icon ? (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-primary-subtle)] text-[var(--color-primary)]">
              {icon}
            </div>
          ) : null}
        </div>

        {(trend ?? subtitle) ? (
          <div className="mt-3 flex items-center gap-2 text-xs">
            {trend ? (
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 font-medium',
                  trend.isPositive ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]',
                )}
              >
                {trend.isPositive ? (
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {trend.value}
              </span>
            ) : null}
            {subtitle ? <span className="text-[var(--color-text-muted)]">{subtitle}</span> : null}
          </div>
        ) : null}
      </Card>
    </motion.div>
  );
}
