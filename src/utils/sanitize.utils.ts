import DOMPurify from 'dompurify';

const ALLOWED_EXTERNAL_PROTOCOLS = new Set(['https:', 'http:', 'mailto:']);

/**
 * Sanitizes untrusted HTML using DOMPurify before rendering.
 * Prefer plain text / JSX wherever possible instead of injecting HTML.
 */
export function sanitizeHtml(dirtyHtml: string): string {
  return DOMPurify.sanitize(dirtyHtml, {
    USE_PROFILES: { html: true },
  });
}

/**
 * Validates that external URLs use safe protocols (blocks javascript:, data:, vbscript:).
 */
export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}
