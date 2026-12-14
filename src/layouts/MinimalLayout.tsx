import { Outlet } from 'react-router-dom';

import { BrandMark } from '@/assets/icons/BrandMark';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { appConfig } from '@/config/app.config';

export function MinimalLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      <header className="flex h-16 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-bg-surface)] px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <BrandMark size={28} />
          <span className="text-sm font-semibold tracking-tight">{appConfig.name}</span>
        </div>
        <ThemeToggle />
      </header>

      <main id="main-content" className="flex flex-1 items-center justify-center p-6">
        <Outlet />
      </main>
    </div>
  );
}
