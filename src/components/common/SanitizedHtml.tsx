import { useMemo } from 'react';

import { sanitizeHtml } from '@/utils/sanitize.utils';

export interface SanitizedHtmlProps {
  html: string;
  className?: string;
}

/**
 * Renders untrusted HTML safely through DOMPurify sanitization.
 * Note: eslint/oxlint react/no-danger is scoped explicitly here for sanitized output only.
 */
export function SanitizedHtml({ html, className }: SanitizedHtmlProps) {
  const cleanHtml = useMemo(() => sanitizeHtml(html), [html]);

  // oxlint-disable-next-line react/no-danger -- Sanitized via DOMPurify in useMemo
  return <div className={className} dangerouslySetInnerHTML={{ __html: cleanHtml }} />;
}
