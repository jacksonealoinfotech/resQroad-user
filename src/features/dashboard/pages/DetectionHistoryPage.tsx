import { useQuery } from '@tanstack/react-query';
import { Alert, DatePicker, Switch } from 'antd';
import type { Dayjs } from 'dayjs';
import { CalendarDays, MapPin, RefreshCw, Search } from 'lucide-react';
import { type SyntheticEvent, useState } from 'react';

import { FilterCard } from '@/components/data-display/FilterCard';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatusTag } from '@/components/ui/OverlayAndDisplay';
import { Select } from '@/components/ui/Select';
import { QUERY_KEYS } from '@/constants/query-keys';
import { detectionApi, type DetectionMapParams } from '@/features/dashboard/api/detection.api';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { DetectionMapLocation } from '@/types';
import { getSafeErrorMessage } from '@/utils/error.utils';

interface MapSize {
  width: number;
  height: number;
}

/** Wide plot on tablets and desktops; a taller, narrower one on phones so pins stay tappable. */
const DESKTOP_MAP: MapSize = { width: 900, height: 380 };
const PHONE_MAP: MapSize = { width: 360, height: 320 };

function formatConfidence(value: number): string {
  return Number.isFinite(value) ? value.toFixed(2) : '—';
}

function getPointPosition(
  location: DetectionMapLocation,
  locations: DetectionMapLocation[],
  { width: MAP_WIDTH, height: MAP_HEIGHT }: MapSize,
): { x: number; y: number } {
  const longitudes = locations.map((item) => item.longitude);
  const latitudes = locations.map((item) => item.latitude);
  const longitudeMin = Math.min(...longitudes);
  const longitudeMax = Math.max(...longitudes);
  const latitudeMin = Math.min(...latitudes);
  const latitudeMax = Math.max(...latitudes);
  const longitudeRange = longitudeMax - longitudeMin;
  const latitudeRange = latitudeMax - latitudeMin;
  const padding = MAP_WIDTH < 500 ? 28 : 44;
  const plotWidth = MAP_WIDTH - padding * 2;
  const plotHeight = MAP_HEIGHT - padding * 2;

  return {
    x:
      padding +
      (longitudeRange === 0 ? 0.5 : (location.longitude - longitudeMin) / longitudeRange) *
        plotWidth,
    y:
      padding +
      (latitudeRange === 0 ? 0.5 : (latitudeMax - location.latitude) / latitudeRange) * plotHeight,
  };
}

function AccidentLocationMap({
  locations,
  selectedId,
  onSelect,
}: {
  locations: DetectionMapLocation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const isPhone = useMediaQuery('(max-width: 639px)');
  const size = isPhone ? PHONE_MAP : DESKTOP_MAP;
  const { width: MAP_WIDTH, height: MAP_HEIGHT } = size;

  if (locations.length === 0) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center rounded-lg border border-dashed border-[var(--color-border-strong)] text-center">
        <MapPin className="h-8 w-8 text-[var(--color-text-muted)]" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium">No accident locations to display</p>
        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
          Accident locations matching your filters will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-muted)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] px-3 py-3 sm:px-4">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">Accident locations map</h2>
          <p className="text-xs text-[var(--color-text-muted)]">
            Locations plotted by latitude and longitude
          </p>
        </div>
        <StatusTag color="red">{locations.length} locations</StatusTag>
      </div>
      <div className="p-2 sm:p-4">
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          role="img"
          aria-label="Map plot of accident locations"
          className="h-auto max-h-[460px] w-full rounded-md"
        >
          <defs>
            <pattern id="map-grid" width="72" height="56" patternUnits="userSpaceOnUse">
              <path
                d="M 72 0 L 0 0 0 56"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.10"
                strokeWidth="1"
              />
            </pattern>
            <filter id="marker-shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.25" />
            </filter>
          </defs>
          <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="var(--color-bg-surface)" rx="12" />
          <rect
            width={MAP_WIDTH}
            height={MAP_HEIGHT}
            fill="url(#map-grid)"
            className="text-[var(--color-text-muted)]"
          />
          {isPhone ? null : (
            <path
              d="M44 190 C150 155 220 225 315 185 S475 145 570 190 S735 225 856 170"
              fill="none"
              stroke="var(--color-primary)"
              strokeOpacity="0.16"
              strokeWidth="2"
              strokeDasharray="8 8"
            />
          )}
          {locations.map((location, index) => {
            const point = getPointPosition(location, locations, size);
            const selected = location.id === selectedId;
            return (
              <g
                key={location.id}
                transform={`translate(${point.x}, ${point.y})`}
                role="button"
                tabIndex={0}
                aria-label={`Select accident at ${location.locationName || 'unnamed location'}`}
                onClick={() => {
                  onSelect(location.id);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelect(location.id);
                  }
                }}
                className="cursor-pointer"
              >
                <title>
                  {index + 1}. {location.locationName} · {location.latitude.toFixed(5)},{' '}
                  {location.longitude.toFixed(5)}
                </title>
                <circle
                  r={selected ? 21 : 18}
                  fill="var(--color-error)"
                  fillOpacity={selected ? 0.22 : 0.14}
                />
                <circle
                  r={isPhone ? (selected ? 14 : 12) : selected ? 11 : 9}
                  fill="var(--color-error)"
                  stroke="var(--color-bg-surface)"
                  strokeWidth="3"
                  filter="url(#marker-shadow)"
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="white"
                  fontSize={isPhone ? 11 : 9}
                  fontWeight="700"
                  pointerEvents="none"
                >
                  {index + 1}
                </text>
              </g>
            );
          })}
          {isPhone ? null : (
            <text x="16" y={MAP_HEIGHT - 14} fill="var(--color-text-muted)" fontSize="11">
              Select a numbered pin or a list item to highlight an accident
            </text>
          )}
        </svg>
      </div>
    </div>
  );
}

export function DetectionHistoryPage() {
  const [mine, setMine] = useState(false);
  const [limit, setLimit] = useState(1000);
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState<DetectionMapParams>({ mine: false, limit: 1000 });

  const locationsQuery = useQuery({
    queryKey: [...QUERY_KEYS.detectionsMap, filters],
    queryFn: () => detectionApi.getMap(filters),
  });

  const applyFilters = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSelectedId(null);
    setFilters({
      mine,
      limit,
      ...(dateRange?.[0] ? { fromDate: dateRange[0].toISOString() } : {}),
      ...(dateRange?.[1] ? { toDate: dateRange[1].toISOString() } : {}),
    });
  };

  const resetFilters = () => {
    setMine(false);
    setLimit(1000);
    setDateRange(null);
    setSelectedId(null);
    setFilters({ mine: false, limit: 1000 });
  };

  const locations = locationsQuery.data?.locations ?? [];

  return (
    <PageContainer maxWidth="2xl">
      <PageHeader
        title="Accident Map"
        subtitle="Explore detected accident locations and review their details."
        actions={
          <Button
            variant="outline"
            icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
            loading={locationsQuery.isFetching}
            onClick={() => {
              void locationsQuery.refetch();
            }}
          >
            Refresh
          </Button>
        }
      />

      <FilterCard
        title="Location filters"
        activeCount={
          [filters.mine || undefined, filters.fromDate ?? filters.toDate].filter(Boolean).length
        }
      >
        <form onSubmit={applyFilters}>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <label className="flex items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm">
              <span>Only my accidents</span>
              <Switch
                checked={mine}
                onChange={(checked) => {
                  setMine(checked);
                }}
              />
            </label>
            <label className="text-sm font-medium">
              Maximum locations
              <Select
                className="mt-1"
                value={limit}
                options={[
                  { label: '100 locations', value: 100 },
                  { label: '500 locations', value: 500 },
                  { label: '1,000 locations', value: 1000 },
                ]}
                onChange={(value) => {
                  setLimit(value);
                }}
              />
            </label>
            <label className="text-sm font-medium md:col-span-2 xl:col-span-1">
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
          <div className="mt-4 flex justify-end gap-2">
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

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)] [&>*]:min-w-0">
        <Card
          title="Accident map"
          extra={
            locationsQuery.data ? (
              <span className="text-xs text-[var(--color-text-muted)]">
                {locationsQuery.data.total} total
              </span>
            ) : null
          }
        >
          {locationsQuery.isLoading ? (
            <div className="flex min-h-72 items-center justify-center text-sm text-[var(--color-text-muted)]">
              Loading accident locations...
            </div>
          ) : locationsQuery.isError ? (
            <Alert type="error" showIcon title={getSafeErrorMessage(locationsQuery.error)} />
          ) : (
            <AccidentLocationMap
              locations={locations}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          )}
        </Card>

        <Card title="Accident list">
          {locationsQuery.isLoading ? (
            <div className="flex min-h-72 items-center justify-center text-sm text-[var(--color-text-muted)]">
              Loading accidents...
            </div>
          ) : locationsQuery.isError ? (
            <Alert type="error" showIcon title={getSafeErrorMessage(locationsQuery.error)} />
          ) : locations.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center text-center">
              <MapPin className="h-8 w-8 text-[var(--color-text-muted)]" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium">No accidents found</p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Accident locations matching your filters will be listed here.
              </p>
            </div>
          ) : (
            <div className="space-y-3 xl:max-h-[620px] xl:overflow-y-auto xl:pr-1">
              {locations.map((location, index) => (
                <button
                  key={location.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(location.id);
                  }}
                  className={`w-full rounded-lg border p-3 text-left transition-colors ${
                    selectedId === location.id
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)]'
                      : 'border-[var(--color-border)] hover:bg-[var(--color-bg-muted)]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-error)] text-xs font-semibold text-white">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold">
                          {location.locationName || 'Unnamed location'}
                        </p>
                        {location.isMine ? <StatusTag color="blue">Mine</StatusTag> : null}
                      </div>
                      <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                        {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                        {location.accidentCount} accident event
                        {location.accidentCount === 1 ? '' : 's'} · Confidence{' '}
                        {formatConfidence(location.confidenceScore)}
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                        {new Date(location.detectedAt).toLocaleString()}
                      </p>
                      <p className="break-anywhere mt-1 text-xs text-[var(--color-text-muted)]">
                        Video: {location.videoId}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>
    </PageContainer>
  );
}
