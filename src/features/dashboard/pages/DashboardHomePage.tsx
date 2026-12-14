import { useQuery } from '@tanstack/react-query';
import { Alert, Progress } from 'antd';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  FileVideo,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Video,
  XCircle,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatusTag } from '@/components/ui/OverlayAndDisplay';
import { Select } from '@/components/ui/Select';
import { QUERY_KEYS } from '@/constants/query-keys';
import { detectionApi } from '@/features/dashboard/api/detection.api';
import { useAuthUser } from '@/stores/auth.store';
import type { DetectionDashboard, OngoingDetection } from '@/types';
import { getSafeErrorMessage } from '@/utils/error.utils';

function MetricCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number | string;
  icon: ReactNode;
  tone: string;
}) {
  return (
    <Card className="h-full">
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs leading-snug text-[var(--color-text-secondary)] sm:text-sm">
            {label}
          </p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-[var(--color-text-primary)] tabular-nums sm:mt-2 sm:text-2xl">
            {value}
          </p>
        </div>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${tone}`}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}

function DetectionRow({ detection }: { detection: OngoingDetection }) {
  return (
    <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
      <div className="flex min-w-0 items-start gap-3 sm:items-center">
        <FileVideo
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-text-muted)] sm:mt-0"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="break-anywhere text-sm font-medium sm:truncate">
            {detection.video?.filename ?? `Video ${detection.videoId}`}
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">
            {new Date(detection.createdAt).toLocaleString()}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 pl-7 sm:pl-0">
        <StatusTag color={detection.accidentDetected ? 'red' : 'green'}>
          {detection.accidentDetected ? 'Accident detected' : 'No accident'}
        </StatusTag>
        <StatusTag color={detection.detectionStatus === 'completed' ? 'blue' : 'gold'}>
          {detection.detectionStatus}
        </StatusTag>
      </div>
    </div>
  );
}

function DetectionSection({
  title,
  items,
  emptyMessage,
}: {
  title: string;
  items: OngoingDetection[];
  emptyMessage: string;
}) {
  return (
    <Card title={title}>
      {items.length ? (
        <div className="divide-y divide-[var(--color-border)]">
          {items.map((detection) => (
            <DetectionRow key={detection.id} detection={detection} />
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">{emptyMessage}</p>
      )}
    </Card>
  );
}

function DashboardContent({ dashboard }: { dashboard: DetectionDashboard }) {
  const { summary } = dashboard;
  const activityMax = Math.max(1, ...dashboard.activity.map((item) => item.checks));

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        <MetricCard
          label="Total videos"
          value={summary.totalVideos}
          icon={<Video className="h-5 w-5" />}
          tone="bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
        />
        <MetricCard
          label="Detection checks"
          value={summary.totalChecks}
          icon={<ShieldCheck className="h-5 w-5" />}
          tone="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
        />
        <MetricCard
          label="Ongoing"
          value={summary.ongoing}
          icon={<Clock3 className="h-5 w-5" />}
          tone="bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
        />
        <MetricCard
          label="Accidents detected"
          value={summary.accidentsDetected}
          icon={<AlertTriangle className="h-5 w-5" />}
          tone="bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300"
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:gap-4 md:grid-cols-4">
        <MetricCard
          label="Completed"
          value={summary.completed}
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300"
        />
        <MetricCard
          label="Failed"
          value={summary.failed}
          icon={<XCircle className="h-5 w-5" />}
          tone="bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
        />
        <MetricCard
          label="No accidents"
          value={summary.noAccidents}
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300"
        />
        <MetricCard
          label="Unchecked videos"
          value={summary.uncheckedVideos}
          icon={<FileVideo className="h-5 w-5" />}
          tone="bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2 [&>*]:min-w-0">
        <DetectionSection
          title="Recent completed detections"
          items={dashboard.recentCompleted}
          emptyMessage="No completed detections in this recent range."
        />
        <Card title="Ongoing detections">
          {dashboard.ongoing.length ? (
            <div className="divide-y divide-[var(--color-border)]">
              {dashboard.ongoing.map((detection) => (
                <div key={detection.id} className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="min-w-0 truncate text-sm font-medium">
                      {detection.video?.filename ?? `Video ${detection.videoId}`}
                    </p>
                    <StatusTag color="gold">{detection.detectionStatus}</StatusTag>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <Progress
                      className="mb-0 flex-1"
                      percent={Math.min(100, Math.max(0, detection.progress))}
                      size="small"
                      showInfo={false}
                    />
                    <span className="text-xs text-[var(--color-text-muted)]">
                      {detection.progress}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
              No detections are currently processing.
            </p>
          )}
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2 [&>*]:min-w-0">
        <Card title="Detection activity">
          {dashboard.activity.length ? (
            <div className="space-y-3">
              {dashboard.activity.map((item) => (
                <div
                  key={item.date}
                  className="grid grid-cols-[3rem_1fr_6.5rem] items-center gap-3 sm:grid-cols-[5.5rem_1fr_7.5rem]"
                >
                  <span className="text-xs text-[var(--color-text-muted)] tabular-nums">
                    <span className="sm:hidden">{item.date.slice(5)}</span>
                    <span className="hidden sm:inline">{item.date}</span>
                  </span>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--color-bg-muted)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-primary)]"
                      style={{
                        width: `${Math.min(100, (item.checks / activityMax) * 100)}%`,
                      }}
                      aria-label={`${item.checks} checks`}
                    />
                  </div>
                  <span className="text-right text-xs whitespace-nowrap tabular-nums">
                    {item.checks} {item.checks === 1 ? 'check' : 'checks'}
                    {item.accidents > 0 ? (
                      <span className="ml-1.5 font-medium text-[var(--color-error)]">
                        · {item.accidents} acc.
                      </span>
                    ) : null}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
              No activity available for this period.
            </p>
          )}
        </Card>

        <Card title="Recent accidents">
          {dashboard.recentAccidents.length ? (
            <div className="divide-y divide-[var(--color-border)]">
              {dashboard.recentAccidents.map((detection) => (
                <DetectionRow key={detection.id} detection={detection} />
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
              No recent accidents detected.
            </p>
          )}
        </Card>
      </div>

      <Card title="Accident locations" className="mt-4">
        {dashboard.accidentLocations.length ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {dashboard.accidentLocations.map((location) => (
              <div
                key={location.detectionId}
                className="flex items-start gap-3 rounded-lg border border-[var(--color-border)] p-3"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-error)]" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {location.locationName || location.videoFilename}
                  </p>
                  <p className="break-anywhere mt-1 text-xs text-[var(--color-text-muted)]">
                    {location.videoFilename} · {location.accidentCount} event
                    {location.accidentCount === 1 ? '' : 's'}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)} ·{' '}
                    {new Date(location.detectedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
            No accident locations are available.
          </p>
        )}
      </Card>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm lg:grid-cols-4">
        {[
          { label: 'Accident events', value: summary.accidentEvents },
          { label: 'Highest confidence', value: summary.highestConfidence },
          {
            label: 'Last completed',
            value: summary.lastCompletedAt
              ? new Date(summary.lastCompletedAt).toLocaleString()
              : 'No completed detections',
          },
          { label: 'Timezone', value: dashboard.timezone || '—' },
        ].map((item) => (
          <div
            key={item.label}
            className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] px-3 py-2.5"
          >
            <dt className="text-xs text-[var(--color-text-muted)]">{item.label}</dt>
            <dd className="break-anywhere mt-0.5 font-medium text-[var(--color-text-primary)]">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function DashboardHomePage() {
  const user = useAuthUser();
  const [recentLimit, setRecentLimit] = useState(5);
  const [days, setDays] = useState(7);
  const dashboardQuery = useQuery({
    queryKey: [...QUERY_KEYS.detectionsDashboard, recentLimit, days],
    queryFn: () => detectionApi.getDashboard(recentLimit, days),
    refetchInterval: 30_000,
  });
  const firstName = user?.fullName.split(' ')[0] ?? '';

  return (
    <PageContainer maxWidth="2xl">
      <PageHeader
        title={firstName ? `Welcome, ${firstName}` : 'Dashboard'}
        subtitle="Overview of your uploaded videos and accident detection activity."
        actions={
          <>
            <label className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
              Recent
              <Select
                className="w-20 sm:w-24"
                value={recentLimit}
                options={[
                  { label: '5', value: 5 },
                  { label: '10', value: 10 },
                  { label: '20', value: 20 },
                ]}
                onChange={(value) => {
                  setRecentLimit(value);
                }}
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
              Days
              <Select
                className="w-20 sm:w-24"
                value={days}
                options={[
                  { label: '7', value: 7 },
                  { label: '14', value: 14 },
                  { label: '30', value: 30 },
                  { label: '90', value: 90 },
                ]}
                onChange={(value) => {
                  setDays(value);
                }}
              />
            </label>
            <Button
              variant="outline"
              aria-label="Refresh dashboard"
              icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
              loading={dashboardQuery.isFetching}
              onClick={() => {
                void dashboardQuery.refetch();
              }}
            />
          </>
        }
      />

      {dashboardQuery.isLoading ? (
        <div className="flex min-h-64 items-center justify-center text-sm text-[var(--color-text-muted)]">
          Loading dashboard...
        </div>
      ) : dashboardQuery.isError ? (
        <Card>
          <Alert type="error" showIcon title={getSafeErrorMessage(dashboardQuery.error)} />
        </Card>
      ) : dashboardQuery.data ? (
        <DashboardContent dashboard={dashboardQuery.data} />
      ) : (
        <Card>
          <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-[var(--color-text-muted)]">
            <Activity className="h-4 w-4" aria-hidden="true" />
            Dashboard data is unavailable.
          </div>
        </Card>
      )}
    </PageContainer>
  );
}
