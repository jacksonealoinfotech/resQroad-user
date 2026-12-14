import { describe, expect, it } from 'vitest';

import { registerSchema, responderRegisterSchema } from '@/features/auth/schemas/auth.schemas';

const valid = {
  fullName: 'Asha Kumar',
  email: 'asha@example.com',
  phone: '+91 98765 43210',
  password: 'Str0ng!Passw0rd',
  confirmPassword: 'Str0ng!Passw0rd',
};

function messages(result: { success: boolean; error?: { issues: { message: string }[] } }) {
  return result.success ? [] : (result.error?.issues.map((issue) => issue.message) ?? []);
}

describe('registerSchema', () => {
  it('accepts a valid registration', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('strips any role field instead of passing it to the backend', () => {
    const result = registerSchema.safeParse({ ...valid, role: 'ADMIN' });
    expect(result.success).toBe(true);
    expect(result.data).not.toHaveProperty('role');
  });

  it.each([
    ['short', 'Password must be at least 8 characters'],
    ['alllowercase1!', 'Password must include at least one uppercase letter'],
    ['ALLUPPERCASE1!', 'Password must include at least one lowercase letter'],
    ['NoDigitsHere!', 'Password must include at least one number'],
    ['NoSymbols123', 'Password must include at least one special character'],
    [' Leading1!space', 'Password must not start or end with a space'],
  ])('rejects the weak password %j', (password, expected) => {
    const result = registerSchema.safeParse({ ...valid, password, confirmPassword: password });
    expect(messages(result)).toContain(expected);
  });

  it('requires matching passwords', () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: 'Different1!' });
    expect(messages(result)).toContain('Passwords do not match');
  });

  it.each(['123', 'abcdefghij', '+0123456789', '1234567890123456'])(
    'rejects the invalid phone %j',
    (phone) => {
      expect(registerSchema.safeParse({ ...valid, phone }).success).toBe(false);
    },
  );

  it('rejects an invalid email', () => {
    expect(registerSchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(false);
  });
});

describe('responderRegisterSchema', () => {
  const responder = {
    ...valid,
    organizationName: 'City General',
    designation: 'Paramedic',
    address: '',
  };

  it('accepts a valid application with an empty optional address', () => {
    expect(responderRegisterSchema.safeParse(responder).success).toBe(true);
  });

  it('requires organization and designation', () => {
    const result = responderRegisterSchema.safeParse({
      ...responder,
      organizationName: ' ',
      designation: '',
    });
    expect(result.success).toBe(false);
    const fields = result.error?.issues.map((issue) => issue.path[0]);
    expect(fields).toEqual(expect.arrayContaining(['organizationName', 'designation']));
  });

  it('limits the address length', () => {
    const result = responderRegisterSchema.safeParse({ ...responder, address: 'x'.repeat(501) });
    expect(result.success).toBe(false);
  });
});
