import { describe, expect, it } from 'vitest';

import { isSafeExternalUrl, sanitizeHtml } from '@/utils/sanitize.utils';

describe('sanitize.utils', () => {
  it('strips dangerous script tags and event handlers from HTML', () => {
    const dirty = '<p onclick="alert(1)">Hello <strong>World</strong></p><script>evil()</script>';
    const clean = sanitizeHtml(dirty);

    expect(clean).toContain('<p>Hello <strong>World</strong></p>');
    expect(clean).not.toContain('<script>');
    expect(clean).not.toContain('onclick');
  });

  it('allows safe external protocols and blocks javascript: URLs', () => {
    expect(isSafeExternalUrl('https://example.com/docs')).toBe(true);
    expect(isSafeExternalUrl('mailto:security@example.com')).toBe(true);
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeExternalUrl('not-a-url')).toBe(false);
  });
});
