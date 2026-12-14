import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { PORTAL } from '@/config/portal.config';
import { ROUTES } from '@/constants/route.constants';
import { useLogout } from '@/features/auth/hooks/useAuth';
import { getAccessState, isPortalRole } from '@/features/auth/lib/access';
import { useAuthUser } from '@/stores/auth.store';

function describe(reason: 'signed-out' | 'wrong-portal' | 'blocked' | 'role'): string {
  switch (reason) {
    case 'wrong-portal':
      return PORTAL.wrongPortalMessage;
    case 'blocked':
      return 'This account is not active. Please contact the SafeRoad AI administrator.';
    case 'signed-out':
      return 'You need to sign in with an account that has access to this page.';
    default:
      return 'Your account does not have permission to view this page.';
  }
}

export function ForbiddenPage() {
  const user = useAuthUser();
  const logout = useLogout();

  const reason = !user
    ? 'signed-out'
    : !isPortalRole(user.role)
      ? 'wrong-portal'
      : getAccessState(user) === 'blocked'
        ? 'blocked'
        : 'role';

  return (
    <div className="flex max-w-md flex-col items-center text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-[var(--color-error)]">
        <ShieldAlert className="h-7 w-7" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold tracking-wider text-[var(--color-error)] uppercase">
        403 · Access denied
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
        You can&apos;t open this page
      </h1>
      <p className="mt-2 text-sm text-[var(--color-text-secondary)]">{describe(reason)}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {reason === 'role' ? (
          <Link to={ROUTES.HOME}>
            <Button variant="primary">Go to my area</Button>
          </Link>
        ) : null}
        {user ? (
          <Button
            variant={reason === 'role' ? 'secondary' : 'primary'}
            onClick={() => {
              void logout();
            }}
          >
            Sign out
          </Button>
        ) : (
          <Link to={ROUTES.LOGIN}>
            <Button variant="primary">Go to sign in</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
