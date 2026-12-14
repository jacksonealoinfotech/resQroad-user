import type { AnchorHTMLAttributes, ReactNode } from 'react';

import { isSafeExternalUrl } from '@/utils/sanitize.utils';

export interface ExternalLinkProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'target' | 'rel'
> {
  href: string;
  children: ReactNode;
}

/**
 * Security-hardened external link that validates URL protocols and enforces noopener/noreferrer.
 */
export function ExternalLink({ href, children, ...props }: ExternalLinkProps) {
  if (!isSafeExternalUrl(href)) {
    return <span>{children}</span>;
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}
