import { Alert } from 'antd';
import { Clock3, LogOut, RefreshCw, ShieldX } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/route.constants';
import { authApi } from '@/features/auth/api/auth.api';
import { useLogout } from '@/features/auth/hooks/useAuth';
import { getAccessState, getHomeRoute } from '@/features/auth/lib/access';
import { notify } from '@/services/notification.service';
import { useAuthStore } from '@/stores/auth.store';
import { getSafeErrorMessage } from '@/utils/error.utils';

const STATUS_COPY = {
  pending: {
    icon: Clock3,
    tone: 'text-[var(--color-warning)] bg-amber-50 dark:bg-amber-500/10',
    title: 'Your application is under review',
    body: 'A SafeRoad AI administrator is reviewing your emergency responder application. Responder features unlock as soon as it is approved.',
    label: 'Pending approval',
  },
  rejected: {
    icon: ShieldX,
    tone: 'text-[var(--color-error)] bg-red-50 dark:bg-red-500/10',
    title: 'Your application was not approved',
    body: 'An administrator reviewed your responder application and did not approve it. Contact your SafeRoad AI administrator if you believe this is a mistake.',
    label: 'Rejected',
  },
} as const;

/** Status screen for responder accounts whose application has not been approved. */
export function ApplicationStatusPage() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const logout = useLogout();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  const state = getAccessState(user);
  if (state !== 'pending' && state !== 'rejected') {
    return <Navigate to={getHomeRoute(user)} replace />;
  }

  const copy = STATUS_COPY[state];
  const Icon = copy.icon;

  const checkStatus = async () => {
    setChecking(true);
    setError(null);
    try {
      const fresh = await authApi.getCurrentUser();
      setUser(fresh);
      if (getAccessState(fresh) === 'granted') {
        notify.success('Your responder account has been approved.');
        void navigate(getHomeRoute(fresh), { replace: true });
      } else {
        notify.info('No change yet. Your application status is up to date.');
      }
    } catch (err: unknown) {
      setError(getSafeErrorMessage(err));
    } finally {
      setChecking(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="text-center"
    >
      <div
        className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${copy.tone}`}
      >
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
        {copy.title}
      </h1>
      <p className="mt-2 text-sm text-[var(--color-text-secondary)]">{copy.body}</p>

      <dl className="mt-5 space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] p-4 text-left text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-[var(--color-text-muted)]">Status</dt>
          <dd className="font-medium" data-testid="application-status">
            {copy.label}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[var(--color-text-muted)]">Applicant</dt>
          <dd className="text-right font-medium">{user.fullName}</dd>
        </div>
        {user.organizationName ? (
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--color-text-muted)]">Organization</dt>
            <dd className="text-right font-medium">{user.organizationName}</dd>
          </div>
        ) : null}
        {user.designation ? (
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--color-text-muted)]">Designation</dt>
            <dd className="text-right font-medium">{user.designation}</dd>
          </div>
        ) : null}
      </dl>

      {error ? <Alert type="error" showIcon title={error} className="mt-4 text-left" /> : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        {state === 'pending' ? (
          <Button
            variant="primary"
            icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
            loading={checking}
            onClick={() => void checkStatus()}
          >
            Check status
          </Button>
        ) : null}
        <Button
          icon={<LogOut className="h-4 w-4" aria-hidden="true" />}
          onClick={() => void logout()}
        >
          Sign out
        </Button>
      </div>
    </motion.div>
  );
}
