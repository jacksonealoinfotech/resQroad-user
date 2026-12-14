import { zodResolver } from '@hookform/resolvers/zod';
import {
  BadgeCheck,
  Briefcase,
  Building2,
  Clock3,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';

import { FormInput, FormTextarea } from '@/components/forms';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/route.constants';
import { AuthFormHeader } from '@/features/auth/components/AuthFormHeader';
import { useResponderRegisterMutation } from '@/features/auth/hooks/useAuth';
import { applyServerErrors } from '@/features/auth/lib/form-errors';
import {
  type ResponderRegisterFormValues,
  responderRegisterSchema,
} from '@/features/auth/schemas/auth.schemas';
import type { RegisteredAccount } from '@/types';

const FIELDS = [
  'fullName',
  'email',
  'phone',
  'password',
  'confirmPassword',
  'organizationName',
  'designation',
  'address',
] as const;
const iconClass = 'h-4 w-4 text-[var(--color-text-muted)]';

function SubmittedPanel({ account }: { account: RegisteredAccount }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="text-center"
      aria-live="polite"
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary-subtle)] text-[var(--color-primary)]">
        <BadgeCheck className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
        Application submitted
      </h1>
      <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
        Thank you, {account.fullName}. An administrator must approve your application before
        responder features become available. You can sign in at any time to check its status.
      </p>
      <dl className="mt-5 space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] p-4 text-left text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-[var(--color-text-muted)]">Status</dt>
          <dd className="inline-flex items-center gap-1.5 font-medium text-[var(--color-warning)]">
            <Clock3 className="h-4 w-4" aria-hidden="true" /> Pending approval
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[var(--color-text-muted)]">Organization</dt>
          <dd className="text-right font-medium">{account.organizationName}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[var(--color-text-muted)]">Email</dt>
          <dd className="text-right font-medium">{account.email}</dd>
        </div>
      </dl>
      <Link to={ROUTES.LOGIN} className="mt-6 inline-block no-underline">
        <Button variant="primary" size="large">
          Go to sign in
        </Button>
      </Link>
    </motion.div>
  );
}

/** Emergency responder application. Submitting it never grants access by itself. */
export function ResponderRegisterPage() {
  const mutation = useResponderRegisterMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<RegisteredAccount | null>(null);

  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = useForm<ResponderRegisterFormValues>({
    resolver: zodResolver(responderRegisterSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      organizationName: '',
      designation: '',
      address: '',
    },
  });

  const onSubmit = async (values: ResponderRegisterFormValues) => {
    setFormError(null);
    try {
      const result = await mutation.mutateAsync(values);
      setSubmitted(result.account);
    } catch (error: unknown) {
      setFormError(applyServerErrors(error, setError, FIELDS));
    }
  };

  if (submitted) {
    return <SubmittedPanel account={submitted} />;
  }

  const isBusy = isSubmitting || mutation.isPending;

  return (
    <div>
      <AuthFormHeader
        badge="Emergency responders"
        title="Apply for responder access"
        subtitle="Hospitals, ambulance services and other responders can apply here. Every application is reviewed by a SafeRoad AI administrator."
        errorMessage={formError}
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormInput
          control={control}
          name="fullName"
          label="Full name"
          placeholder="Dr. Ravi Menon"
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
            label="Work email"
            placeholder="name@hospital.org"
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            control={control}
            name="organizationName"
            label="Organization / hospital"
            placeholder="City General Hospital"
            autoComplete="organization"
            required
            disabled={isBusy}
            prefix={<Building2 className={iconClass} aria-hidden="true" />}
          />
          <FormInput
            control={control}
            name="designation"
            label="Designation"
            placeholder="Paramedic"
            autoComplete="organization-title"
            required
            disabled={isBusy}
            prefix={<Briefcase className={iconClass} aria-hidden="true" />}
          />
        </div>
        <FormTextarea
          control={control}
          name="address"
          label="Address (optional)"
          placeholder="Station or hospital address"
          rows={2}
          disabled={isBusy}
        />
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

        <p className="flex items-start gap-2 text-xs text-[var(--color-text-muted)]">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Responder features stay locked until an administrator approves your application.
        </p>

        <Button
          variant="primary"
          htmlType="submit"
          size="large"
          block
          loading={isBusy}
          disabled={isBusy}
        >
          {isBusy ? 'Submitting application…' : 'Submit application'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
        Already applied? <Link to={ROUTES.LOGIN}>Sign in to check your status</Link>
      </p>
    </div>
  );
}
