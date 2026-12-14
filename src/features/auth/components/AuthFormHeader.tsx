import { Alert } from 'antd';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';

export interface AuthFormHeaderProps {
  badge: string;
  title: string;
  subtitle: ReactNode;
  errorMessage?: string | null;
}

/** Consistent heading and animated error banner for the authentication forms. */
export function AuthFormHeader({ badge, title, subtitle, errorMessage }: AuthFormHeaderProps) {
  return (
    <>
      <div className="mb-6">
        <p className="mb-2 inline-flex items-center rounded-full bg-[var(--color-primary-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-primary)]">
          {badge}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{subtitle}</p>
      </div>

      <AnimatePresence initial={false}>
        {errorMessage ? (
          <motion.div
            key="form-error"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            role="alert"
          >
            <Alert type="error" showIcon title={errorMessage} className="mb-5" />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
