import { motion } from 'motion/react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface PageContainerProps {
  children: ReactNode;
  maxWidth?: 'lg' | 'xl' | '2xl' | 'full';
  className?: string;
}

const MAX_WIDTH_MAP: Record<NonNullable<PageContainerProps['maxWidth']>, string> = {
  lg: 'max-w-5xl',
  xl: 'max-w-6xl',
  '2xl': 'max-w-7xl',
  full: 'max-w-full',
};

export function PageContainer({ children, maxWidth = '2xl', className }: PageContainerProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      className={cn(
        'mx-auto w-full px-3 py-5 sm:px-6 sm:py-6 lg:px-8',
        MAX_WIDTH_MAP[maxWidth],
        className,
      )}
    >
      {children}
    </motion.div>
  );
}
