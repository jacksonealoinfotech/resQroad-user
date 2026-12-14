import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

export interface FilterCardProps {
  title?: string;
  /** Number of filters currently applied, shown next to the title. */
  activeCount?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Filters panel: always open from the `md` breakpoint up, collapsed behind a toggle on phones so
 * the results stay near the top of the screen.
 */
export function FilterCard({
  title = 'Filters',
  activeCount = 0,
  className,
  children,
}: FilterCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <Card
      className={cn(!open && '[&>.ant-card-body]:hidden md:[&>.ant-card-body]:block', className)}
      title={
        <span className="flex items-center gap-2">
          <SlidersHorizontal
            className="h-4 w-4 text-[var(--color-text-muted)]"
            aria-hidden="true"
          />
          {title}
          {activeCount > 0 ? (
            <span className="rounded-full bg-[var(--color-primary-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--color-primary)]">
              {activeCount} active
            </span>
          ) : null}
        </span>
      }
      extra={
        <div className="md:hidden">
          <Button
            variant="ghost"
            size="small"
            aria-expanded={open}
            onClick={() => {
              setOpen((value) => !value);
            }}
          >
            {open ? 'Hide' : 'Show'}
            <ChevronDown
              className={cn('h-4 w-4 transition-transform', open && 'rotate-180')}
              aria-hidden="true"
            />
          </Button>
        </div>
      }
    >
      {children}
    </Card>
  );
}
