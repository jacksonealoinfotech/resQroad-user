import { useQuery } from '@tanstack/react-query';
import { Alert, DatePicker, Pagination, Progress } from 'antd';
import type { Dayjs } from 'dayjs';
import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  FileVideo,
  RefreshCw,
  Search,
} from 'lucide-react';
import { type SyntheticEvent, useState } from 'react';

import { FilterCard } from '@/components/data-display/FilterCard';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { StatusTag } from '@/components/ui/OverlayAndDisplay';
import { Select } from '@/components/ui/Select';
import { QUERY_KEYS } from '@/constants/query-keys';
import {
  detectionApi,
  type DetectionListParams,
  type DetectionSortOrder,
  type DetectionStatusFilter,
} from '@/features/dashboard/api/detection.api';
import type { OngoingDetection } from '@/types';
import { getSafeErrorMessage } from '@/utils/error.utils';

function getStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case 'completed':
      return 'green';
    case 'failed':
      return 'red';
    case 'processing':
      return 'blue';
    default:
      return 'gold';
  }
}

function DetectionResultCard({ detection }: { detection: OngoingDetection }) {
  const isComplete = detection.detectionStatus.toLowerCase() === 'completed';
  const isRunning = ['pending', 'processing'].includes(detection.detectionStatus.toLowerCase());
  const progress = Math.min(100, Math.max(0, detection.progress));

  return (
    <article className="rounded-lg border border-[var(--color-border)] p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-subtle)] text-[var(--color-primary)]">
            <FileVideo className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold">
              {detection.video?.filename ?? `Video ${detection.videoId}`}
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Created {new Date(detection.createdAt).toLocaleString()}
              {detection.user?.fullName ? ` · ${detection.user.fullName}` : ''}
            </p>
            {detection.video?.url ? (
              <a
                href={detection.video.url}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block text-xs text-[var(--color-primary)]"
              >
                View source video
              </a>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusTag color={getStatusColor(detection.detectionStatus)}>
            {detection.detectionStatus}
          </StatusTag>
          {isComplete ? (
            <StatusTag
              color={detection.accidentDetected ? 'red' : 'green'}
              icon={
                detection.accidentDetected ? (
                  <CircleAlert className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                )
              }
            >
              {detection.accidentDetected ? 'Accident detected' : 'No accident'}
            </StatusTag>
          ) : null}
        </div>
      </div>

      {isRunning ? (
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-xs text-[var(--color-text-secondary)]">
            <span>
              {detection.detectionStatus === 'pending' ? 'Waiting to start' : 'Processing'}
            </span>
            <span>{progress}%</span>
          </div>
          <Progress percent={progress} size="small" showInfo={false} />
        </div>
      ) : null}

      {isComplete ? (
        <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-[var(--color-bg-muted)] p-3 text-sm sm:grid-cols-3">
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">Confidence score</p>
            <p className="mt-1 font-medium">{detection.confidenceScore}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">Video duration</p>
            <p className="mt-1 font-medium">
              {detection.videoDurationSeconds !== null
                ? `${detection.videoDurationSeconds.toFixed(1)} sec`
                : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">Frames analyzed</p>
            <p className="mt-1 font-medium">{detection.framesAnalyzed ?? '—'}</p>
          </div>
          {detection.location?.name ? (
            <div className="col-span-2 sm:col-span-3">
              <p className="text-xs text-[var(--color-text-muted)]">Location</p>
              <p className="mt-1 font-medium">{detection.location.name}</p>
            </div>
          ) : null}
          {detection.accidentTimestamps.length ? (
            <div className="col-span-2 sm:col-span-3">
              <p className="text-xs text-[var(--color-text-muted)]">Accident time ranges</p>
              <div className="mt-1 flex flex-wrap gap-2">
                {detection.accidentTimestamps.map((segment, index) => (
                  <StatusTag key={`${segment.startSeconds}-${index}`}>
                    {segment.startSeconds.toFixed(1)}s–{segment.endSeconds.toFixed(1)}s
                  </StatusTag>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {detection.detectionStatus.toLowerCase() === 'failed' && detection.errorMessage ? (
        <Alert className="mt-3" type="error" showIcon title={detection.errorMessage} />
      ) : null}
      {detection.warnings.length > 0 ? (
        <Alert className="mt-3" type="warning" showIcon title={detection.warnings.join(' ')} />
      ) : null}
    </article>
  );
}

export function DetectionResultsPage() {
  const [sort, setSort] = useState<DetectionSortOrder>('newest');
  const [status, setStatus] = useState<DetectionStatusFilter | ''>('');
  const [accidentFilter, setAccidentFilter] = useState<'all' | 'true' | 'false'>('all');
  const [videoId, setVideoId] = useState('');
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [filters, setFilters] = useState<DetectionListParams>({
    page: 1,
    pageSize: 20,
    sort: 'newest',
  });

  const resultsQuery = useQuery({
    queryKey: [...QUERY_KEYS.detectionsList, filters],
    queryFn: () => detectionApi.list(filters),
  });

  const applyFilters = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextFilters: DetectionListParams = {
      page: 1,
      pageSize: filters.pageSize,
      sort,
      ...(status ? { status } : {}),
      ...(accidentFilter !== 'all' ? { accidentDetected: accidentFilter === 'true' } : {}),
      ...(videoId.trim() ? { videoId: videoId.trim() } : {}),
      ...(dateRange?.[0] ? { fromDate: dateRange[0].toISOString() } : {}),
      ...(dateRange?.[1] ? { toDate: dateRange[1].toISOString() } : {}),
    };
    setFilters(nextFilters);
  };

  const resetFilters = () => {
    setSort('newest');
    setStatus('');
    setAccidentFilter('all');
    setVideoId('');
    setDateRange(null);
    setFilters({ page: 1, pageSize: 20, sort: 'newest' });
  };

  const detections = resultsQuery.data?.items ?? [];

  return (
    <PageContainer maxWidth="lg">
      <PageHeader
        title="Detection Results"
        subtitle="Review accident detection results and filter previous analyses."
        actions={
          <Button
            variant="outline"
            icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
            loading={resultsQuery.isFetching}
            onClick={() => void resultsQuery.refetch()}
          >
            Refresh
          </Button>
        }
      />

      <FilterCard
        activeCount={
          [
            filters.status,
            filters.accidentDetected,
            filters.videoId,
            filters.fromDate ?? filters.toDate,
          ].filter((value) => value !== undefined).length
        }
      >
        <form onSubmit={applyFilters}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-sm font-medium">
              Sort
              <Select
                className="mt-1"
                value={sort}
                options={[
                  { label: 'Newest first', value: 'newest' },
                  { label: 'Oldest first', value: 'oldest' },
                ]}
                onChange={(value) => {
                  setSort(value);
                }}
              />
            </label>
            <label className="text-sm font-medium">
              Status
              <Select
                className="mt-1"
                value={status || 'all'}
                options={[
                  { label: 'All statuses', value: 'all' },
                  { label: 'Pending', value: 'pending' },
                  { label: 'Processing', value: 'processing' },
                  { label: 'Completed', value: 'completed' },
                  { label: 'Failed', value: 'failed' },
                ]}
                onChange={(value) => {
                  setStatus(value === 'all' ? '' : value);
                }}
              />
            </label>
            <label className="text-sm font-medium">
              Accident detected
              <Select
                className="mt-1"
                value={accidentFilter}
                options={[
                  { label: 'All results', value: 'all' },
                  { label: 'Accident detected', value: 'true' },
                  { label: 'No accident', value: 'false' },
                ]}
                onChange={(value) => {
                  setAccidentFilter(value);
                }}
              />
            </label>
            <label className="text-sm font-medium">
              Video ID
              <Input
                className="mt-1"
                prefix={<Search className="h-4 w-4 text-[var(--color-text-muted)]" />}
                placeholder="Filter by video ID"
                value={videoId}
                onChange={(event) => {
                  setVideoId(event.target.value);
                }}
              />
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              Date range
              <DatePicker.RangePicker
                className="mt-1 w-full"
                showTime
                value={dateRange}
                onChange={(dates) => {
                  setDateRange(dates);
                }}
                placeholder={['From date and time', 'To date and time']}
                suffix={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
              />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <Button variant="outline" htmlType="button" onClick={resetFilters}>
              Reset
            </Button>
            <Button
              variant="primary"
              htmlType="submit"
              icon={<Search className="h-4 w-4" aria-hidden="true" />}
            >
              Apply filters
            </Button>
          </div>
        </form>
      </FilterCard>

      <Card
        title="Detection results"
        className="mt-4"
        extra={
          resultsQuery.data ? (
            <span className="text-xs text-[var(--color-text-muted)]">
              {resultsQuery.data.pagination.totalItems} total
            </span>
          ) : null
        }
      >
        {resultsQuery.isLoading ? (
          <div className="flex min-h-44 items-center justify-center text-sm text-[var(--color-text-muted)]">
            Loading detection results...
          </div>
        ) : resultsQuery.isError ? (
          <Alert type="error" showIcon title={getSafeErrorMessage(resultsQuery.error)} />
        ) : detections.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <FileVideo className="h-8 w-8 text-[var(--color-text-muted)]" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium">No detection results found</p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Try changing or resetting the filters.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {detections.map((detection) => (
              <DetectionResultCard key={detection.id} detection={detection} />
            ))}
          </div>
        )}

        {resultsQuery.data && resultsQuery.data.pagination.totalItems > 0 ? (
          <div className="mt-4 flex justify-end">
            <Pagination
              current={resultsQuery.data.pagination.page || filters.page}
              pageSize={resultsQuery.data.pagination.pageSize || filters.pageSize}
              total={resultsQuery.data.pagination.totalItems}
              showSizeChanger
              responsive
              pageSizeOptions={[20, 50, 100]}
              onChange={(page, pageSize) => {
                setFilters((current) => ({ ...current, page, pageSize }));
              }}
            />
          </div>
        ) : null}
      </Card>
    </PageContainer>
  );
}
