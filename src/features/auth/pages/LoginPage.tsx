import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from 'antd';
import { Ambulance, Lock, Mail, UserPlus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { FormInput } from '@/components/forms';
import { Button } from '@/components/ui/Button';
import { PORTAL } from '@/config/portal.config';
import { API_ERROR_CODES, HTTP_STATUS } from '@/constants/api.constants';
import { ROUTES } from '@/constants/route.constants';
import { useLoginMutation } from '@/features/auth/hooks/useAuth';
import { getAccessState, getHomeRoute } from '@/features/auth/lib/access';
import { type LoginFormValues, loginSchema } from '@/features/auth/schemas/auth.schemas';
import type { AuthUser } from '@/types';
import { getSafeErrorMessage, isApiError } from '@/utils/error.utils';

interface LocationState {
  from?: {
    pathname: string;
  };
}

/** Maps backend auth errors to clear, non-revealing messages. */
function describeLoginError(error: unknown): string {
  if (isApiError(error)) {
    if (error.code === API_ERROR_CODES.PORTAL_ACCESS_DENIED) {
      return PORTAL.wrongPortalMessage;
    }
    if (error.code === API_ERROR_CODES.ACCOUNT_NOT_ACTIVE) {
      return 'This account is inactive or suspended. Please contact the SafeRoad AI administrator.';
    }
    if (error.status === HTTP_STATUS.TOO_MANY_REQUESTS) {
      return 'Too many sign-in attempts. Please wait a minute and try again.';
    }
  }
  return getSafeErrorMessage(error);
}

/** Return to the originally requested page only if the account can actually use it. */
function resolveDestination(user: AuthUser, fromPath: string | undefined): string {
  const home = getHomeRoute(user);
  if (!fromPath || getAccessState(user) !== 'granted') {
    return home;
  }
  const publicPaths: string[] = [ROUTES.HOME, ROUTES.LOGIN, ROUTES.FORBIDDEN, ROUTES.NOT_FOUND];
  return publicPaths.includes(fromPath) ? home : fromPath;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginMutation = useLoginMutation();

  const fromPath = (location.state as LocationState | null)?.from?.pathname;

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const session = await loginMutation.mutateAsync(values);
      void navigate(resolveDestination(session.user, fromPath), { replace: true });
    } catch {
      // Error state is rendered via loginMutation.error
    }
  };

  const isBusy = isSubmitting || loginMutation.isPending;
  const errorMessage = loginMutation.isError ? describeLoginError(loginMutation.error) : null;

  return (
    <div>
      <div className="mb-6">
        <p className="mb-2 inline-flex items-center rounded-full bg-[var(--color-primary-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-primary)]">
          {PORTAL.appName}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{PORTAL.loginSubtitle}</p>
      </div>

      <AnimatePresence initial={false}>
        {errorMessage ? (
          <motion.div
            key="login-error"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            role="alert"
          >
            <Alert type="error" showIcon title={errorMessage} className="mb-5" />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormInput
          control={control}
          name="email"
          type="email"
          label="Email address"
          placeholder="name@example.com"
          autoComplete="username"
          required
          disabled={isBusy}
          prefix={<Mail className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />}
        />

        <FormInput
          control={control}
          name="password"
          type="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          disabled={isBusy}
          prefix={<Lock className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />}
        />

        <Button
          variant="primary"
          htmlType="submit"
          size="large"
          block
          loading={isBusy}
          disabled={isBusy}
          className="mt-6"
        >
          {isBusy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      {PORTAL.registrationEnabled ? (
        <div className="mt-6 space-y-3 border-t border-[var(--color-border)] pt-5">
          <p className="text-center text-xs font-medium tracking-wide text-[var(--color-text-muted)] uppercase">
            New to SafeRoad AI?
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Link to={ROUTES.REGISTER} className="no-underline">
              <Button
                variant="outline"
                block
                icon={<UserPlus className="h-4 w-4" aria-hidden="true" />}
              >
                Create account
              </Button>
            </Link>
            <Link to={ROUTES.RESPONDER_REGISTER} className="no-underline">
              <Button
                variant="outline"
                block
                icon={<Ambulance className="h-4 w-4" aria-hidden="true" />}
              >
                Join as responder
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-center text-xs text-[var(--color-text-muted)]">
          Administrator accounts are provisioned by the platform operator. There is no public
          sign-up for this console.
        </p>
      )}
    </div>
  );
}
