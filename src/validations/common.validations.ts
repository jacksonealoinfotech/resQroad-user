import { z } from 'zod';

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email address is required')
  .max(254, 'Email address is too long')
  .pipe(z.email('Enter a valid email address'));

/** Mirrors the backend password policy (app/common/validators.py). */
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must not exceed 128 characters')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter')
  .regex(/[0-9]/, 'Password must include at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character')
  .refine((value) => value === value.trim(), 'Password must not start or end with a space');

export const loginPasswordSchema = z
  .string()
  .min(1, 'Password is required')
  .max(128, 'Password must not exceed 128 characters');

export const fullNameSchema = z
  .string()
  .trim()
  .min(2, 'Full name must be at least 2 characters')
  .max(120, 'Full name must not exceed 120 characters');

/** Mirrors the backend phone rule: optional "+", 8 to 15 digits; spaces, dashes, dots and brackets allowed. */
export const phoneSchema = z
  .string()
  .trim()
  .min(1, 'Phone number is required')
  .refine(
    (value) => /^\+?[1-9]\d{7,14}$/.test(value.replace(/[\s\-().]/g, '')),
    'Enter a valid phone number (8–15 digits, optionally starting with +)',
  );

export function requiredStringSchema(fieldLabel: string, minLength = 1, maxLength = 255) {
  return z
    .string()
    .trim()
    .min(minLength, `${fieldLabel} is required`)
    .max(maxLength, `${fieldLabel} must not exceed ${maxLength} characters`);
}
