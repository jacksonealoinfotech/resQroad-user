import {
  Ambulance,
  Camera,
  LayoutDashboard,
  Map as MapIcon,
  ScanSearch,
  ShieldCheck,
  Upload,
  UserRound,
} from 'lucide-react';
import type { ReactNode } from 'react';

import type { Permission, UserRole } from '@/constants/app.constants';
import { PERMISSIONS, USER_ROLES } from '@/constants/app.constants';
import { ROUTES } from '@/constants/route.constants';

export interface NavItem {
  key: string;
  label: string;
  path: string;
  icon: ReactNode;
  roles?: UserRole[];
  permissions?: Permission[];
  /** Shown in the bottom tab bar on phones and tablets (keep to four). */
  bottomNav?: boolean;
  /** Shorter label for the bottom tab bar. */
  shortLabel?: string;
}

/** Sidebar entries, filtered by role and permission. Later SafeRoad modules add items here. */
export const DASHBOARD_NAV_ITEMS: NavItem[] = [
  {
    key: 'admin-home',
    label: 'Admin overview',
    path: ROUTES.ADMIN_HOME,
    icon: <ShieldCheck className="h-4 w-4" aria-hidden="true" />,
    roles: [USER_ROLES.ADMIN],
    permissions: [PERMISSIONS.DASHBOARD_VIEW],
  },
  {
    key: 'user-home',
    bottomNav: true,
    shortLabel: 'Home',
    label: 'Dashboard',
    path: ROUTES.USER_HOME,
    icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" />,
    roles: [USER_ROLES.USER],
    permissions: [PERMISSIONS.DASHBOARD_VIEW],
  },
  {
    key: 'responder-home',
    bottomNav: true,
    shortLabel: 'Home',
    label: 'Dashboard',
    path: ROUTES.RESPONDER_HOME,
    icon: <Ambulance className="h-4 w-4" aria-hidden="true" />,
    roles: [USER_ROLES.EMERGENCY_RESPONDER],
    permissions: [PERMISSIONS.DASHBOARD_VIEW],
  },
  {
    key: 'upload-video',
    bottomNav: true,
    shortLabel: 'Videos',
    label: 'Upload Video',
    path: ROUTES.UPLOAD_VIDEO,
    icon: <Upload className="h-4 w-4" aria-hidden="true" />,
    roles: [USER_ROLES.USER, USER_ROLES.EMERGENCY_RESPONDER],
  },
  {
    key: 'camera-management',
    label: 'Camera Management',
    path: ROUTES.CAMERA_MANAGEMENT,
    icon: <Camera className="h-4 w-4" aria-hidden="true" />,
    roles: [USER_ROLES.USER, USER_ROLES.EMERGENCY_RESPONDER],
  },
  {
    key: 'detection-results',
    bottomNav: true,
    shortLabel: 'Results',
    label: 'Detection Results',
    path: ROUTES.DETECTION_RESULTS,
    icon: <ScanSearch className="h-4 w-4" aria-hidden="true" />,
    roles: [USER_ROLES.USER, USER_ROLES.EMERGENCY_RESPONDER],
  },
  {
    key: 'detection-history',
    bottomNav: true,
    shortLabel: 'Map',
    label: 'Accident Map',
    path: ROUTES.DETECTION_HISTORY,
    icon: <MapIcon className="h-4 w-4" aria-hidden="true" />,
    roles: [USER_ROLES.USER, USER_ROLES.EMERGENCY_RESPONDER],
  },
  {
    key: 'my-profile',
    label: 'My Profile',
    path: ROUTES.MY_PROFILE,
    icon: <UserRound className="h-4 w-4" aria-hidden="true" />,
    roles: [USER_ROLES.USER, USER_ROLES.EMERGENCY_RESPONDER],
  },
];
