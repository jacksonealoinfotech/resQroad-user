/**
 * Identity of this SafeRoad AI web application ("portal").
 *
 * resQroad-admin and resQroad-user share all other source files; this file is what differs.
 * The backend enforces which roles may open a session in each portal (via the
 * `X-SafeRoad-Client` header); the values here only drive UI routing and copy.
 */
import type { UserRole } from '@/constants/app.constants';

export type PortalId = 'admin' | 'user';

export interface PortalConfig {
  /** Sent to the backend in the X-SafeRoad-Client header. */
  id: PortalId;
  /** Roles allowed to use this application. */
  allowedRoles: readonly UserRole[];
  /** Whether public self-registration pages are offered. */
  registrationEnabled: boolean;
  appName: string;
  audienceLabel: string;
  loginHeadline: string;
  loginSubtitle: string;
  highlights: readonly string[];
  /** Shown when an account of another portal tries to sign in here. */
  wrongPortalMessage: string;
}

export const PORTAL: PortalConfig = {
  id: 'user',
  allowedRoles: ['USER', 'EMERGENCY_RESPONDER'],
  registrationEnabled: true,
  appName: 'SafeRoad AI',
  audienceLabel: 'Users & responders',
  loginHeadline: 'Faster help when every minute counts',
  loginSubtitle: 'Sign in to follow incidents and emergency alerts.',
  highlights: [
    'AI-assisted detection of road accidents from traffic cameras',
    'Verified emergency responders, approved by administrators',
    'Secure sign-in with role-based access to every feature',
  ],
  wrongPortalMessage:
    'Administrator accounts sign in through the SafeRoad AI admin console, not this app.',
};
