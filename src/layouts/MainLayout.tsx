import { Link, Outlet } from 'react-router-dom';

import { BrandMark } from '@/assets/icons/BrandMark';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Button } from '@/components/ui/Button';
import { appConfig } from '@/config/app.config';
import { ROUTES } from '@/constants/route.constants';
import { useIsAuthenticated } from '@/stores/auth.store';

const CURRENT_YEAR = new Date().getFullYear();

export function MainLayout() {
  const isAuthenticated = useIsAuthenticated();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      <header className="sticky top-0 z-[var(--z-sticky)] border-b border-[var(--color-border)] bg-[var(--color-bg-surface)]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to={ROUTES.HOME} className="flex items-center gap-2.5 no-underline">
            <BrandMark size={30} />
            <span className="text-base font-semibold tracking-tight text-[var(--color-text-primary)]">
              {appConfig.name}
            </span>
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-3">
            <ThemeToggle />
            <Link to={isAuthenticated ? ROUTES.HOME : ROUTES.LOGIN}>
              <Button variant="primary">{isAuthenticated ? 'Go to Dashboard' : 'Sign In'}</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg-surface)] py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-[var(--color-text-muted)] sm:flex-row sm:px-6 lg:px-8">
          <span>
            &copy; {CURRENT_YEAR} {appConfig.name}
          </span>
          <span>Version {appConfig.version}</span>
        </div>
      </footer>
    </div>
  );
}
