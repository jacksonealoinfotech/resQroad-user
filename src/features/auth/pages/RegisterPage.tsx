import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail, Phone, User } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';

import { FormInput } from '@/components/forms';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/route.constants';
import { AuthFormHeader } from '@/features/auth/components/AuthFormHeader';
import { useRegisterMutation } from '@/features/auth/hooks/useAuth';
import { applyServerErrors } from '@/features/auth/lib/form-errors';
import { type RegisterFormValues, registerSchema } from '@/features/auth/schemas/auth.schemas';
import { notify } from '@/services/notification.service';

const FIELDS = ['fullName', 'email', 'phone', 'password', 'confirmPassword'] as const;
const iconClass = 'h-4 w-4 text-[var(--color-text-muted)]';

/** Public USER registration. The role is assigned by the backend; it is never selectable here. */
export function RegisterPage() {
  const navigate = useNavigate();
  const registerMutation = useRegisterMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', phone: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setFormError(null);
    try {
      const result = await registerMutation.mutateAsync(values);
      notify.success(result.message || 'Registration successful. You can now sign in.');
      void navigate(ROUTES.LOGIN, { replace: true });
    } catch (error: unknown) {
      setFormError(applyServerErrors(error, setError, FIELDS));
    }
  };

  const isBusy = isSubmitting || registerMutation.isPending;

  return (
    <div>
      <AuthFormHeader
        badge="Create account"
        title="Join SafeRoad AI"
        subtitle="Register to receive accident information and alerts relevant to you."
        errorMessage={formError}
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormInput
          control={control}
          name="fullName"
          label="Full name"
          placeholder="Asha Kumar"
          autoComplete="name"
          required
          disabled={isBusy}
          prefix={<User className={iconClass} aria-hidden="true" />}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            control={control}
            name="email"
            type="email"
            label="Email address"
            placeholder="name@example.com"
            autoComplete="email"
            required
            disabled={isBusy}
            prefix={<Mail className={iconClass} aria-hidden="true" />}
          />
          <FormInput
            control={control}
            name="phone"
            type="tel"
            label="Phone number"
            placeholder="+91 98765 43210"
            autoComplete="tel"
            required
            disabled={isBusy}
            prefix={<Phone className={iconClass} aria-hidden="true" />}
          />
        </div>
        <FormInput
          control={control}
          name="password"
          type="password"
          label="Password"
          placeholder="Create a strong password"
          autoComplete="new-password"
          hint="At least 8 characters with upper- and lower-case letters, a number and a symbol."
          required
          disabled={isBusy}
          prefix={<Lock className={iconClass} aria-hidden="true" />}
        />
        <FormInput
          control={control}
          name="confirmPassword"
          type="password"
          label="Confirm password"
          placeholder="Repeat your password"
          autoComplete="new-password"
          required
          disabled={isBusy}
          prefix={<Lock className={iconClass} aria-hidden="true" />}
        />

        <Button
          variant="primary"
          htmlType="submit"
          size="large"
          block
          loading={isBusy}
          disabled={isBusy}
          className="mt-2"
        >
          {isBusy ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <div className="mt-6 space-y-2 text-center text-sm text-[var(--color-text-secondary)]">
        <p>
          Already registered? <Link to={ROUTES.LOGIN}>Sign in</Link>
        </p>
        <p>
          Emergency responder?{' '}
          <Link to={ROUTES.RESPONDER_REGISTER}>Apply for responder access</Link>
        </p>
      </div>
    </div>
  );
}
