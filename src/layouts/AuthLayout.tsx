import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { Outlet } from 'react-router-dom';

import { BrandMark } from '@/assets/icons/BrandMark';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { appConfig } from '@/config/app.config';
import { PORTAL } from '@/config/portal.config';

const CURRENT_YEAR = new Date().getFullYear();

function BrandPanel() {
  return (
    <aside
      className="relative hidden overflow-hidden lg:flex lg:w-[44%] lg:flex-col lg:justify-between lg:p-12"
      style={{
        background:
          'radial-gradient(120% 80% at 0% 0%, rgb(255 255 255 / 0.16) 0%, transparent 55%), radial-gradient(90% 70% at 100% 100%, rgb(239 68 68 / 0.35) 0%, transparent 60%), linear-gradient(150deg, #0b1f3a 0%, #12345f 55%, #1d4ed8 100%)',
      }}
    >
      <div className="flex items-center gap-3 text-white">
        <BrandMark size={36} alt="" />
        <span className="text-lg font-semibold tracking-tight">SafeRoad AI</span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="max-w-md text-white"
      >
        <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-white/70 uppercase">
          {PORTAL.appName}
        </p>
        <h2 className="text-3xl leading-tight font-semibold tracking-tight">
          {PORTAL.loginHeadline}
        </h2>
        <ul className="mt-8 space-y-3">
          {PORTAL.highlights.map((item) => (
            <li key={item} className="flex items-start gap-3 text-sm text-white/90">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-white" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </motion.div>

      <p className="text-xs text-white/60">
        &copy; {CURRENT_YEAR} SafeRoad AI. All rights reserved.
      </p>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full border border-white/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -bottom-8 h-48 w-48 rounded-full border border-white/10"
      />
    </aside>
  );
}

export function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      <BrandPanel />

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex h-16 items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-2.5 lg:invisible">
            <BrandMark size={30} alt="" />
            <span className="text-base font-semibold tracking-tight">{appConfig.name}</span>
          </div>
          <ThemeToggle />
        </header>

        <main
          id="main-content"
          className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-6 shadow-[var(--shadow-md)] sm:p-8"
          >
            <Outlet />
          </motion.div>

          <div className="mt-6 flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
            <ShieldCheck className="h-4 w-4 text-[var(--color-success)]" aria-hidden="true" />
            <span>Secured sign-in · sessions protected with HttpOnly cookies</span>
          </div>
        </main>

        <footer className="py-4 text-center text-xs text-[var(--color-text-muted)] lg:hidden">
          &copy; {CURRENT_YEAR} SafeRoad AI. All rights reserved.
        </footer>
      </div>
    </div>
  );
}
