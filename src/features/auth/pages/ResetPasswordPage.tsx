import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';

import { FormInput } from '@/components/forms';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/route.constants';
import { useResetPasswordMutation } from '@/features/auth/hooks/useAuth';
import {
  type ResetPasswordFormValues,
  resetPasswordSchema,
} from '@/features/auth/schemas/auth.schemas';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('token') ?? 'demo-reset-token';
  const resetPasswordMutation = useResetPasswordMutation();

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: tokenFromUrl,
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    await resetPasswordMutation.mutateAsync({
      token: values.token,
      password: values.password,
    });
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          Set a new password
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Choose a strong password for your account.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormInput
          control={control}
          name="password"
          type="password"
          label="New password"
          placeholder="Minimum 8 characters"
          autoComplete="new-password"
          hint="Include uppercase, lowercase, and at least one number."
          required
          prefix={<Lock className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />}
        />

        <FormInput
          control={control}
          name="confirmPassword"
          type="password"
          label="Confirm new password"
          placeholder="Re-enter your new password"
          autoComplete="new-password"
          required
          prefix={<Lock className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />}
        />

        <Button
          variant="primary"
          htmlType="submit"
          size="large"
          block
          loading={isSubmitting || resetPasswordMutation.isPending}
        >
          Update password
        </Button>
      </form>

      <div className="mt-6 text-center">
        <Link
          to={ROUTES.LOGIN}
          className="text-sm font-medium text-[var(--color-primary)] hover:underline"
        >
          Return to sign in
        </Link>
      </div>
    </div>
  );
}
