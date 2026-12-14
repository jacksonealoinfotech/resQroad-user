import { FileQuestion } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/route.constants';

export function NotFoundPage() {
  return (
    <div className="flex max-w-md flex-col items-center text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary-subtle)] text-[var(--color-primary)]">
        <FileQuestion className="h-7 w-7" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-wider text-[var(--color-primary)]">
        404 Error
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
        The page you requested does not exist or may have been moved.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to={ROUTES.HOME}>
          <Button variant="primary">Go home</Button>
        </Link>
        <Link to={ROUTES.HOME}>
          <Button variant="outline">Open dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
