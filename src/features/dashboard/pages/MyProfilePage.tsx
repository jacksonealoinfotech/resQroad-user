import { Alert } from 'antd';
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Clock3,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';

import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { Avatar, Modal, Skeleton, StatusTag } from '@/components/ui/OverlayAndDisplay';
import { ACCOUNT_STATUS, APPROVAL_STATUS, ROLE_LABELS } from '@/constants/app.constants';
import { authApi } from '@/features/auth/api/auth.api';
import { notify } from '@/services/notification.service';
import { useAuthStore } from '@/stores/auth.store';
import type { ProfileUpdatePayload } from '@/types';
import { formatDate } from '@/utils/date.utils';
import { getSafeErrorMessage } from '@/utils/error.utils';

function DetailRow({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-lg px-3 py-3">
      <span className="mt-0.5 text-[var(--color-text-muted)]" aria-hidden="true">
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-medium text-[var(--color-text-muted)]">{label}</dt>
        <dd className="mt-0.5 break-words text-sm text-[var(--color-text-primary)]">{value}</dd>
      </div>
    </div>
  );
}

/** `NOT_REQUIRED` → `Not required`. */
function humanize(value: string): string {
  const text = value.replace(/_/g, ' ').toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function MyProfilePage() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ProfileUpdatePayload>({
    fullName: '',
    phone: '',
    organizationName: '',
    designation: '',
    address: '',
  });

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const fresh = await authApi.getCurrentUser();
        if (active) {
          setUser(fresh);
        }
      } catch (loadError: unknown) {
        if (active) {
          setError(getSafeErrorMessage(loadError));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    void loadProfile();
    return () => {
      active = false;
    };
  }, [setUser]);

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName ?? '',
        phone: user.phone ?? '',
        organizationName: user.organizationName ?? '',
        designation: user.designation ?? '',
        address: user.address ?? '',
      });
    }
  }, [user]);

  if (!user) {
    return null;
  }

  const initials =
    user.fullName
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U';

  const openEditor = () => {
    setError(null);
    setEditing(true);
  };

  const closeEditor = () => {
    if (!saving) {
      setEditing(false);
      setError(null);
    }
  };

  const saveProfile = async () => {
    if (!form.fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!form.phone.trim()) {
      setError('Phone number is required.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const updated = await authApi.updateProfile({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        organizationName: form.organizationName?.trim() || undefined,
        designation: form.designation?.trim() || undefined,
        address: form.address?.trim() || undefined,
      });
      setUser({ ...user, ...updated });
      setEditing(false);
      notify.success('Profile updated successfully.');
    } catch (saveError: unknown) {
      setError(getSafeErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageContainer maxWidth="lg">
      <PageHeader
        title="My Profile"
        subtitle="View and manage your account information."
        actions={
          <Button icon={<Pencil className="h-4 w-4" aria-hidden="true" />} onClick={openEditor}>
            Edit profile
          </Button>
        }
      />

      {loading ? (
        <Card>
          <Skeleton active paragraph={{ rows: 8 }} />
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          <Card>
            <div className="flex flex-col items-center text-center">
              <Avatar
                size={96}
                src={user.avatarUrl}
                className="bg-[var(--color-primary)] text-2xl font-semibold text-white"
              >
                {initials}
              </Avatar>
              <h2 className="mt-4 text-lg font-semibold">{user.fullName}</h2>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">{user.email}</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <StatusTag color="blue">{ROLE_LABELS[user.role]}</StatusTag>
                {user.isEmailVerified ? (
                  <StatusTag color="green" icon={<BadgeCheck className="h-3 w-3" />}>
                    Email verified
                  </StatusTag>
                ) : (
                  <StatusTag color="gold">Email not verified</StatusTag>
                )}
              </div>
            </div>
          </Card>

          <Card title="Profile information">
            {error ? <Alert type="error" showIcon title={error} className="mb-3" /> : null}
            <dl className="grid grid-cols-1 divide-y divide-[var(--color-border)] sm:grid-cols-2 sm:divide-y-0">
              <DetailRow
                icon={<UserRound className="h-4 w-4" />}
                label="Full name"
                value={user.fullName}
              />
              <DetailRow icon={<Mail className="h-4 w-4" />} label="Email" value={user.email} />
              <DetailRow
                icon={<Phone className="h-4 w-4" />}
                label="Phone"
                value={user.phone || 'Not provided'}
              />
              <DetailRow
                icon={<ShieldCheck className="h-4 w-4" />}
                label="Account status"
                value={
                  <StatusTag
                    color={user.accountStatus === ACCOUNT_STATUS.ACTIVE ? 'green' : 'gold'}
                  >
                    {humanize(user.accountStatus)}
                  </StatusTag>
                }
              />
              {user.organizationName ? (
                <DetailRow
                  icon={<Building2 className="h-4 w-4" />}
                  label="Organization"
                  value={user.organizationName}
                />
              ) : null}
              {user.designation ? (
                <DetailRow
                  icon={<BadgeCheck className="h-4 w-4" />}
                  label="Designation"
                  value={user.designation}
                />
              ) : null}
              {user.address ? (
                <DetailRow
                  icon={<MapPin className="h-4 w-4" />}
                  label="Address"
                  value={user.address}
                />
              ) : null}
              <DetailRow
                icon={<CalendarDays className="h-4 w-4" />}
                label="Member since"
                value={user.createdAt ? formatDate(user.createdAt) : 'Not available'}
              />
              <DetailRow
                icon={<Clock3 className="h-4 w-4" />}
                label="Last login"
                value={user.lastLoginAt ? formatDate(user.lastLoginAt) : 'Not available'}
              />
              <DetailRow
                icon={<ShieldCheck className="h-4 w-4" />}
                label="Approval status"
                value={
                  <StatusTag
                    color={
                      user.approvalStatus === APPROVAL_STATUS.NOT_REQUIRED ||
                      user.approvalStatus === APPROVAL_STATUS.APPROVED
                        ? 'green'
                        : 'gold'
                    }
                  >
                    {humanize(user.approvalStatus)}
                  </StatusTag>
                }
              />
            </dl>
          </Card>
        </div>
      )}

      <Modal
        title="Edit profile"
        open={editing}
        onCancel={closeEditor}
        footer={[
          <Button key="cancel" variant="outline" onClick={closeEditor} disabled={saving}>
            Cancel
          </Button>,
          <Button key="save" variant="primary" onClick={() => void saveProfile()} loading={saving}>
            Save changes
          </Button>,
        ]}
      >
        <div className="space-y-4">
          {error ? <Alert type="error" showIcon title={error} /> : null}
          <label className="block text-sm font-medium">
            Full name <span className="text-[var(--color-error)]">*</span>
            <Input
              className="mt-1"
              value={form.fullName}
              onChange={(event) => {
                setForm((current) => ({ ...current, fullName: event.target.value }));
              }}
            />
          </label>
          <label className="block text-sm font-medium">
            Email
            <Input className="mt-1" value={user.email} disabled />
          </label>
          <label className="block text-sm font-medium">
            Phone <span className="text-[var(--color-error)]">*</span>
            <Input
              className="mt-1"
              value={form.phone}
              onChange={(event) => {
                setForm((current) => ({ ...current, phone: event.target.value }));
              }}
            />
          </label>
          {user.role !== 'USER' ? (
            <label className="block text-sm font-medium">
              Organization
              <Input
                className="mt-1"
                value={form.organizationName}
                onChange={(event) => {
                  setForm((current) => ({ ...current, organizationName: event.target.value }));
                }}
              />
            </label>
          ) : null}
          {user.role !== 'USER' ? (
            <label className="block text-sm font-medium">
              Designation
              <Input
                className="mt-1"
                value={form.designation}
                onChange={(event) => {
                  setForm((current) => ({ ...current, designation: event.target.value }));
                }}
              />
            </label>
          ) : null}
          <label className="block text-sm font-medium">
            Address
            <Textarea
              className="mt-1"
              rows={3}
              value={form.address}
              onChange={(event) => {
                setForm((current) => ({ ...current, address: event.target.value }));
              }}
            />
          </label>
        </div>
      </Modal>
    </PageContainer>
  );
}
