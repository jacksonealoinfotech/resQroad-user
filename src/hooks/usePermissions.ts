import type { Permission, UserRole } from '@/constants/app.constants';
import { hasRequiredPermissions, hasRequiredRole, useAuthUser } from '@/stores/auth.store';

export function usePermissions() {
  const user = useAuthUser();

  return {
    user,
    hasRole: (roles: UserRole[]) => hasRequiredRole(user, roles),
    hasPermission: (permission: Permission) => hasRequiredPermissions(user, [permission]),
    hasAllPermissions: (permissions: Permission[]) => hasRequiredPermissions(user, permissions),
  };
}
