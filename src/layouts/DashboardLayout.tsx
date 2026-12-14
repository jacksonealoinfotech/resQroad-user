import type { MenuProps } from 'antd';
import {
  ChevronDown,
  LogOut,
  Menu,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  User as UserIcon,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

import { BrandMark } from '@/assets/icons/BrandMark';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Button } from '@/components/ui/Button';
import { Avatar, Drawer, Dropdown, Tooltip } from '@/components/ui/OverlayAndDisplay';
import { appConfig } from '@/config/app.config';
import { DASHBOARD_NAV_ITEMS, type NavItem } from '@/config/navigation.config';
import { ROLE_LABELS } from '@/constants/app.constants';
import { ROUTES } from '@/constants/route.constants';
import { cn } from '@/lib/utils';
import { hasRequiredPermissions, hasRequiredRole, useAuthUser } from '@/stores/auth.store';
import { useMobileNavOpen, useSidebarCollapsed, useUiStore } from '@/stores/ui.store';
import type { AuthUser } from '@/types';

const CURRENT_YEAR = new Date().getFullYear();

export interface DashboardLayoutProps {
  navItems?: NavItem[];
  onLogout?: () => void | Promise<void>;
}

function getInitials(user: AuthUser | null): string {
  return (
    user?.fullName
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() ?? 'U'
  );
}

function UserAvatar({ user, size = 32 }: { user: AuthUser | null; size?: number }) {
  return (
    <Avatar
      size={size}
      src={user?.avatarUrl}
      icon={!user ? <UserIcon className="h-4 w-4" /> : undefined}
      className="shrink-0 bg-[var(--color-primary)] text-xs font-semibold text-white"
    >
      {getInitials(user)}
    </Avatar>
  );
}

function SidebarContent({
  items,
  collapsed,
  user,
  onNavigate,
  onLogout,
}: {
  items: NavItem[];
  collapsed: boolean;
  user: AuthUser | null;
  onNavigate?: () => void;
  onLogout?: () => void | Promise<void>;
}) {
  return (
    <div className="flex h-full flex-col">
      <Link
        to={ROUTES.HOME}
        onClick={onNavigate}
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-[var(--color-border)] px-4 no-underline',
          collapsed ? 'justify-center' : 'gap-2.5',
        )}
      >
        <BrandMark size={30} />
        {!collapsed ? (
          <span className="truncate text-sm font-semibold tracking-tight text-[var(--color-text-primary)]">
            {appConfig.name}
          </span>
        ) : null}
      </Link>

      <nav aria-label="Sidebar navigation" className="flex-1 overflow-y-auto p-3">
        {!collapsed ? (
          <p className="px-3 pt-1 pb-2 text-[11px] font-semibold tracking-wider text-[var(--color-text-muted)] uppercase">
            Menu
          </p>
        ) : null}
        <div className="space-y-1">
          {items.map((item) => {
            const link = (
              <NavLink
                key={item.key}
                to={item.path}
                end
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium no-underline transition-colors',
                    collapsed && 'justify-center px-2',
                    isActive
                      ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] before:absolute before:top-2 before:bottom-2 before:left-0 before:w-[3px] before:rounded-full before:bg-[var(--color-primary)]'
                      : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]',
                  )
                }
              >
                <span className="shrink-0">{item.icon}</span>
                {!collapsed ? <span className="truncate">{item.label}</span> : null}
              </NavLink>
            );

            return collapsed ? (
              <Tooltip key={item.key} title={item.label} placement="right">
                {link}
              </Tooltip>
            ) : (
              link
            );
          })}
        </div>
      </nav>

      <div
        className={cn(
          'flex shrink-0 items-center gap-3 border-t border-[var(--color-border)] p-3',
          collapsed && 'justify-center',
        )}
      >
        {collapsed ? (
          <Tooltip title={user?.fullName ?? 'Account'} placement="right">
            <Link to={ROUTES.MY_PROFILE} aria-label="My profile">
              <UserAvatar user={user} />
            </Link>
          </Tooltip>
        ) : (
          <>
            <Link
              to={ROUTES.MY_PROFILE}
              onClick={onNavigate}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 no-underline hover:bg-[var(--color-bg-muted)]"
            >
              <UserAvatar user={user} />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-[var(--color-text-primary)]">
                  {user?.fullName ?? 'Guest'}
                </span>
                <span className="block truncate text-xs text-[var(--color-text-muted)]">
                  {user ? ROLE_LABELS[user.role] : 'Member'}
                </span>
              </span>
            </Link>
            {onLogout ? (
              <Tooltip title="Sign out">
                <Button
                  variant="ghost"
                  aria-label="Sign out"
                  icon={<LogOut className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => {
                    onNavigate?.();
                    void onLogout();
                  }}
                />
              </Tooltip>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

/** Fixed tab bar for phones and tablets; "More" opens the full navigation drawer. */
function BottomNav({ items, onMore }: { items: NavItem[]; onMore: () => void }) {
  const tabClass =
    'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[11px] font-medium no-underline transition-colors';

  return (
    <nav
      aria-label="Bottom navigation"
      className="fixed inset-x-0 bottom-0 z-[var(--z-fixed)] border-t border-[var(--color-border)] bg-[var(--color-bg-surface)]/95 pb-[var(--safe-bottom)] backdrop-blur lg:hidden"
    >
      <div className="mx-auto flex h-[var(--bottom-nav-height)] max-w-xl items-stretch gap-1 px-2 py-1.5">
        {items.map((item) => (
          <NavLink
            key={item.key}
            to={item.path}
            end
            className={({ isActive }) =>
              cn(
                tabClass,
                isActive
                  ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
              )
            }
          >
            <span className="[&>svg]:h-5 [&>svg]:w-5">{item.icon}</span>
            <span className="max-w-full truncate">{item.shortLabel ?? item.label}</span>
          </NavLink>
        ))}
        <button
          type="button"
          onClick={onMore}
          className={cn(
            tabClass,
            'cursor-pointer border-0 bg-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
          )}
        >
          <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
          <span>More</span>
        </button>
      </div>
    </nav>
  );
}

export function DashboardLayout({
  navItems = DASHBOARD_NAV_ITEMS,
  onLogout,
}: DashboardLayoutProps) {
  const user = useAuthUser();
  const location = useLocation();
  const collapsed = useSidebarCollapsed();
  const mobileNavOpen = useMobileNavOpen();
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);

  const visibleItems = navItems.filter(
    (item) => hasRequiredRole(user, item.roles) && hasRequiredPermissions(user, item.permissions),
  );
  const bottomItems = visibleItems.filter((item) => item.bottomNav).slice(0, 4);
  const currentItem = visibleItems.find((item) => item.path === location.pathname);

  const closeMobileNav = () => {
    setMobileNavOpen(false);
  };

  const profileMenuItems: MenuProps['items'] = [
    {
      key: 'user-info',
      label: (
        <div className="max-w-[240px] px-1 py-0.5">
          <p className="truncate text-sm font-medium text-[var(--color-text-primary)]">
            {user?.fullName ?? 'Guest'}
          </p>
          <p className="truncate text-xs text-[var(--color-text-muted)]">{user?.email ?? ''}</p>
        </div>
      ),
      disabled: true,
    },
    { type: 'divider' },
    {
      key: 'profile',
      icon: <UserIcon className="h-4 w-4" aria-hidden="true" />,
      label: <Link to={ROUTES.MY_PROFILE}>My Profile</Link>,
    },
    {
      key: 'logout',
      icon: <LogOut className="h-4 w-4" aria-hidden="true" />,
      label: 'Sign out',
      danger: true,
      onClick: () => {
        void onLogout?.();
      },
    },
  ];

  return (
    <div className="flex min-h-dvh bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      {/* Desktop collapsible sidebar */}
      <aside
        aria-label="Primary sidebar"
        className={cn(
          'hidden shrink-0 border-r border-[var(--color-border)] bg-[var(--color-bg-surface)] transition-[width] duration-200 lg:block',
          collapsed ? 'w-[var(--sidebar-collapsed-width)]' : 'w-[var(--sidebar-width)]',
        )}
      >
        <div className="sticky top-0 h-dvh">
          <SidebarContent
            items={visibleItems}
            collapsed={collapsed}
            user={user}
            onLogout={onLogout}
          />
        </div>
      </aside>

      {/* Phone and tablet navigation drawer */}
      <Drawer
        placement="left"
        open={mobileNavOpen}
        onClose={closeMobileNav}
        size="min(288px, 85vw)"
        styles={{ body: { padding: 0 }, header: { display: 'none' } }}
      >
        <SidebarContent
          items={visibleItems}
          collapsed={false}
          user={user}
          onNavigate={closeMobileNav}
          onLogout={onLogout}
        />
      </Drawer>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-[var(--z-sticky)] flex h-14 items-center justify-between gap-2 border-b border-[var(--color-border)] bg-[var(--color-bg-surface)]/90 px-3 backdrop-blur sm:h-16 sm:px-6">
          <div className="flex min-w-0 items-center gap-1.5">
            <div className="lg:hidden">
              <Button
                variant="ghost"
                aria-label="Open navigation menu"
                icon={<Menu className="h-5 w-5" aria-hidden="true" />}
                onClick={() => {
                  setMobileNavOpen(true);
                }}
              />
            </div>
            <div className="hidden lg:block">
              <Button
                variant="ghost"
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                icon={
                  collapsed ? (
                    <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                  )
                }
                onClick={toggleSidebar}
              />
            </div>
            <Link
              to={ROUTES.HOME}
              className="flex min-w-0 items-center gap-2 no-underline lg:hidden"
            >
              <BrandMark size={26} />
              <span className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
                {appConfig.name}
              </span>
            </Link>
            {currentItem ? (
              <span className="hidden truncate text-sm font-medium text-[var(--color-text-secondary)] lg:inline">
                {currentItem.label}
              </span>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <ThemeToggle />
            <Dropdown
              menu={{ items: profileMenuItems }}
              trigger={['click']}
              placement="bottomRight"
            >
              <button
                type="button"
                aria-label="Open user account menu"
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-left transition-colors hover:border-[var(--color-border)] hover:bg-[var(--color-bg-muted)] sm:px-2"
              >
                <UserAvatar user={user} />
                <div className="hidden max-w-[160px] text-left md:block">
                  <p className="truncate text-xs leading-tight font-semibold text-[var(--color-text-primary)]">
                    {user?.fullName ?? 'Guest User'}
                  </p>
                  <p className="truncate text-[11px] leading-tight text-[var(--color-text-muted)]">
                    {user ? ROLE_LABELS[user.role] : 'Member'}
                  </p>
                </div>
                <ChevronDown
                  className="hidden h-3.5 w-3.5 text-[var(--color-text-muted)] sm:block"
                  aria-hidden="true"
                />
              </button>
            </Dropdown>
          </div>
        </header>

        <main
          id="main-content"
          className="flex-1 pb-[calc(var(--bottom-nav-height)+var(--safe-bottom))] lg:pb-0"
        >
          <Outlet />
        </main>

        <footer className="hidden border-t border-[var(--color-border)] bg-[var(--color-bg-surface)] px-6 py-3 text-xs text-[var(--color-text-muted)] lg:block">
          <div className="flex items-center justify-between gap-2">
            <span>
              &copy; {CURRENT_YEAR} {appConfig.name}
            </span>
            <span>v{appConfig.version}</span>
          </div>
        </footer>
      </div>

      <BottomNav
        items={bottomItems}
        onMore={() => {
          setMobileNavOpen(true);
        }}
      />
    </div>
  );
}
