import { z } from 'zod';

import {
  emailSchema,
  fullNameSchema,
  loginPasswordSchema,
  passwordSchema,
  phoneSchema,
  requiredStringSchema,
} from '@/validations/common.validations';

export const loginSchema = z.object({
  email: emailSchema,
  password: loginPasswordSchema,
});

export type LoginFormValues = z.infer<typeof loginSchema>;

const passwordsMatch = {
  path: ['confirmPassword'],
  error: 'Passwords do not match',
};

const registrationFields = {
  fullName: fullNameSchema,
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
  confirmPassword: z.string().min(1, 'Please confirm your password'),
};

/** Public USER registration. There is deliberately no role field. */
export const registerSchema = z
  .object(registrationFields)
  .refine((data) => data.password === data.confirmPassword, passwordsMatch);

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const responderRegisterSchema = z
  .object({
    ...registrationFields,
    organizationName: requiredStringSchema('Organization / hospital', 2, 160),
    designation: requiredStringSchema('Designation', 2, 120),
    address: z.string().trim().max(500, 'Address must not exceed 500 characters'),
  })
  .refine((data) => data.password === data.confirmPassword, passwordsMatch);

export type ResponderRegisterFormValues = z.infer<typeof responderRegisterSchema>;

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Reset token is missing or invalid'),
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    error: 'Passwords do not match',
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
