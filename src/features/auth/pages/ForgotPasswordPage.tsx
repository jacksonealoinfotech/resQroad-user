import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from 'antd';
import { ArrowLeft, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';

import { FormInput } from '@/components/forms';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/route.constants';
import { useForgotPasswordMutation } from '@/features/auth/hooks/useAuth';
import {
  type ForgotPasswordFormValues,
  forgotPasswordSchema,
} from '@/features/auth/schemas/auth.schemas';

export function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const forgotPasswordMutation = useForgotPasswordMutation();

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    await forgotPasswordMutation.mutateAsync(values);
    setSubmitted(true);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          Reset your password
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Enter your account email and we will send password reset instructions.
        </p>
      </div>

      {submitted ? (
        <Alert
          type="success"
          showIcon
          title="Check your inbox"
          description="If an account matches that email address, reset instructions have been sent."
          className="mb-5"
        />
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormInput
          control={control}
          name="email"
          type="email"
          label="Work email"
          placeholder="name@company.com"
          autoComplete="email"
          required
          prefix={<Mail className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />}
        />

        <Button
          variant="primary"
          htmlType="submit"
          size="large"
          block
          loading={isSubmitting || forgotPasswordMutation.isPending}
        >
          Send reset link
        </Button>
      </form>

      <div className="mt-6 text-center">
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
