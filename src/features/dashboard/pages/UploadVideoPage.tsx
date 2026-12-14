import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, DatePicker, Pagination, Progress, Upload as AntUpload } from 'antd';
import type { UploadFile } from 'antd/es/upload/interface';
import type { Dayjs } from 'dayjs';
import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Eye,
  FileVideo,
  ScanSearch,
  Search,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';

import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { Modal, StatusTag } from '@/components/ui/OverlayAndDisplay';
import { QUERY_KEYS } from '@/constants/query-keys';
import { videoApi, type VideoListResult } from '@/features/dashboard/api/video.api';
import { useDetectionProgress } from '@/features/realtime';
import { notify } from '@/services/notification.service';
import type { VideoDetectionResult, VideoRecord } from '@/types';
import { getSafeErrorMessage } from '@/utils/error.utils';

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const COMPLETED_STATUSES = ['completed', 'complete', 'succeeded', 'success'];

function isCompletedStatus(status: string | null | undefined): boolean {
  return COMPLETED_STATUSES.includes((status ?? '').toLowerCase());
}

function formatSeconds(value: number | null | undefined): string {
  return typeof value === 'number' ? `${value.toFixed(1)}s` : '—';
}

function formatDateTime(value: string | null | undefined): string {
  return value ? new Date(value).toLocaleString() : '—';
}

function DetailItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-[var(--color-text-muted)]">{label}</dt>
      <dd className="mt-1 font-medium break-words">{children}</dd>
    </div>
  );
}

function DetectionResultDetails({ result }: { result: VideoDetectionResult }) {
  const status = result.detectionStatus.toLowerCase();
  const isFailed = ['failed', 'error'].includes(status);

  return (
    <div className="space-y-4 text-sm">
      {isCompletedStatus(status) ? (
        <Alert
          type={result.accidentDetected ? 'error' : 'success'}
          showIcon
          title={
            result.accidentDetected
              ? 'Accident detected in this video.'
              : 'No accident detected in this video.'
          }
        />
      ) : null}

      <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[var(--color-border)] p-3 sm:grid-cols-3">
        <DetailItem label="Status">
          <StatusTag color={isFailed ? 'red' : isCompletedStatus(status) ? 'blue' : 'gold'}>
            {result.detectionStatus}
          </StatusTag>
        </DetailItem>
        <DetailItem label="Progress">{Math.min(100, Math.max(0, result.progress))}%</DetailItem>
        <DetailItem label="Confidence score">{result.confidenceScore}</DetailItem>
        <DetailItem label="Confidence threshold">{result.confidenceThreshold ?? '—'}</DetailItem>
        <DetailItem label="Model">{result.modelName || '—'}</DetailItem>
        <DetailItem label="Sample FPS">{result.sampleFps ?? '—'}</DetailItem>
        <DetailItem label="Video duration">{formatSeconds(result.videoDurationSeconds)}</DetailItem>
        <DetailItem label="Frames analyzed">{result.framesAnalyzed ?? '—'}</DetailItem>
      </dl>

      {result.location ? (
        <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[var(--color-border)] p-3">
          <div className="col-span-2">
            <DetailItem label="Location">{result.location.name || 'Unnamed location'}</DetailItem>
          </div>
          <DetailItem label="Coordinates">
            {result.location.latitude.toFixed(5)}, {result.location.longitude.toFixed(5)}
          </DetailItem>
          <DetailItem label="Location source">{result.location.source}</DetailItem>
        </dl>
      ) : null}

      {result.accidentTimestamps.length > 0 ? (
        <div>
          <p className="mb-2 text-xs font-medium text-[var(--color-text-secondary)]">
            Accident time ranges
          </p>
          <div className="overflow-x-auto rounded-lg border border-[var(--color-border)]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--color-bg-muted)] text-[var(--color-text-muted)]">
                <tr>
                  <th className="px-3 py-2 font-medium">Start</th>
                  <th className="px-3 py-2 font-medium">End</th>
                  <th className="px-3 py-2 font-medium">Peak</th>
                  <th className="px-3 py-2 font-medium">Confidence</th>
                  <th className="px-3 py-2 font-medium">Frame hits</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {result.accidentTimestamps.map((segment, index) => (
                  <tr key={`${segment.startSeconds}-${segment.endSeconds}-${index}`}>
                    <td className="px-3 py-2">{formatSeconds(segment.startSeconds)}</td>
                    <td className="px-3 py-2">{formatSeconds(segment.endSeconds)}</td>
                    <td className="px-3 py-2">{formatSeconds(segment.peakSeconds)}</td>
                    <td className="px-3 py-2">{segment.confidence}</td>
                    <td className="px-3 py-2">{segment.frameHits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <DetailItem label="Created">{formatDateTime(result.createdAt)}</DetailItem>
        <DetailItem label="Started">{formatDateTime(result.startedAt)}</DetailItem>
        <DetailItem label="Completed">{formatDateTime(result.completedAt)}</DetailItem>
      </dl>

      {result.processedVideoPath ? (
        <DetailItem label="Processed video">{result.processedVideoPath}</DetailItem>
      ) : null}

      {result.errorMessage ? <Alert type="error" showIcon title={result.errorMessage} /> : null}
      {result.warnings.length > 0 ? (
        <Alert type="warning" showIcon title={result.warnings.join(' ')} />
      ) : null}
    </div>
  );
}

function getDetectionStatus(video: VideoRecord): string {
  return (video.detectionStatus ?? '').toLowerCase();
}

function isDetectionRunning(video: VideoRecord): boolean {
  return ['pending', 'processing'].includes(getDetectionStatus(video));
}

/** Live progress from `detection.progress` realtime events (no refetch involved). */
function DetectionProgressBar({ videoId, status }: { videoId: string; status: string }) {
  const progress = useDetectionProgress(videoId) ?? 0;
  return (
    <div className="mt-3">
      <div className="mb-1 flex justify-between text-xs text-[var(--color-text-secondary)]">
        <span>{status === 'pending' ? 'Waiting to start' : 'Detecting accidents'}</span>
        <span>{progress}%</span>
      </div>
      <Progress percent={progress} size="small" showInfo={false} />
    </div>
  );
}

export function UploadVideoPage() {
  const [file, setFile] = useState<UploadFile | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [description, setDescription] = useState('');
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectedVideo, setSelectedVideo] = useState<VideoRecord | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [deleteVideo, setDeleteVideo] = useState<VideoRecord | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [detectingVideoIds, setDetectingVideoIds] = useState<string[]>([]);
  const [detectionErrors, setDetectionErrors] = useState<Record<string, string>>({});
  const [resultsVideo, setResultsVideo] = useState<VideoRecord | null>(null);
  const queryClient = useQueryClient();

  // Release the local preview's object URL when it is replaced or the page unmounts, so the
  // browser does not keep the whole video in memory.
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const videoListQuery = useQuery({
    queryKey: [...QUERY_KEYS.myVideos, page, pageSize],
    queryFn: () => videoApi.list(page, pageSize),
  });

  const uploadMutation = useMutation({
    mutationFn: () => {
      if (!selectedFile) {
        throw new Error('Select a video before uploading.');
      }
      return videoApi.upload(selectedFile, description);
    },
    onSuccess: () => {
      notify.success('Video uploaded successfully.');
      setFile(null);
      setSelectedFile(null);
      setPreviewUrl(null);
      setDescription('');
      setError(null);
      setUploadOpen(false);
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.myVideos });
    },
  });

  const resultsQuery = useQuery({
    queryKey: QUERY_KEYS.videoResults(resultsVideo?.id),
    queryFn: () => videoApi.getResults(resultsVideo?.id ?? ''),
    enabled: Boolean(resultsVideo),
  });

  const deleteMutation = useMutation({
    mutationFn: (videoId: string) => videoApi.delete(videoId),
    onSuccess: () => {
      notify.success('Video deleted successfully.');
      setDeleteVideo(null);
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.myVideos });
    },
  });

  const addVideo = () => {
    if (!selectedFile) {
      setError('Select a video before uploading.');
      return;
    }
    setError(null);
    uploadMutation.mutate();
  };

  const closeUpload = () => {
    setUploadOpen(false);
    setError(null);
  };

  const openDetails = async (video: VideoRecord) => {
    setDetailsLoading(true);
    setDetailsOpen(true);
    try {
      const freshVideo = await videoApi.getById(video.id);
      setSelectedVideo(freshVideo);
    } catch (detailsError: unknown) {
      setError(getSafeErrorMessage(detailsError));
      setSelectedVideo(video);
    } finally {
      setDetailsLoading(false);
    }
  };

  const detectAccident = async (videoId: string, force: boolean) => {
    setDetectingVideoIds((current) =>
      current.includes(videoId) ? current : [...current, videoId],
    );
    setDetectionErrors((current) => {
      const { [videoId]: _previousError, ...remainingErrors } = current;
      return remainingErrors;
    });
    try {
      const result = await videoApi.detect(videoId, force);
      // Show "Detecting…" straight away; the refetch (and realtime events) confirm it.
      queryClient.setQueriesData<VideoListResult>({ queryKey: QUERY_KEYS.myVideos }, (list) =>
        list
          ? {
              ...list,
              items: list.items.map((item) =>
                item.id === videoId
                  ? {
                      ...item,
                      detectionStatus: result.detectionStatus,
                      isDetectionCompleted: isCompletedStatus(result.detectionStatus),
                      accidentDetected: result.accidentDetected,
                    }
                  : item,
              ),
            }
          : list,
      );
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.myVideos });
    } catch (detectionError: unknown) {
      setDetectionErrors((current) => ({
        ...current,
        [videoId]: getSafeErrorMessage(detectionError),
      }));
    } finally {
      setDetectingVideoIds((current) => current.filter((id) => id !== videoId));
    }
  };

  const videos = videoListQuery.data?.items ?? [];
  const visibleVideos = videos.filter((video) => {
    const matchesSearch =
      video.filename.toLowerCase().includes(search.trim().toLowerCase()) ||
      (video.description ?? '').toLowerCase().includes(search.trim().toLowerCase());
    const uploadedAt = new Date(video.uploadedAt);
    const matchesDate =
      !dateRange ||
      ((!dateRange[0] || uploadedAt >= dateRange[0].startOf('day').toDate()) &&
        (!dateRange[1] || uploadedAt <= dateRange[1].endOf('day').toDate()));
    return matchesSearch && matchesDate;
  });

  return (
    <PageContainer maxWidth="lg">
      <PageHeader
        title="Upload Video"
        subtitle="Upload dashcam or CCTV footage and run accident detection on it."
        actions={
          <Button
            variant="primary"
            icon={<UploadCloud className="h-4 w-4" aria-hidden="true" />}
            onClick={() => {
              setUploadOpen(true);
            }}
          >
            Upload Video
          </Button>
        }
      />

      <Card
        title="Your videos"
        extra={
          videoListQuery.data ? (
            <span className="text-xs text-[var(--color-text-muted)]">
              {videoListQuery.data.pagination.totalItems} total
            </span>
          ) : null
        }
      >
        <div className="mb-2 grid gap-3 sm:grid-cols-[minmax(0,1fr)_260px]">
          <Input
            prefix={<Search className="h-4 w-4 text-[var(--color-text-muted)]" />}
            placeholder="Search videos"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
            allowClear
          />
          <DatePicker.RangePicker
            className="w-full"
            placeholder={['From date', 'To date']}
            suffix={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
            value={dateRange}
            onChange={(dates) => {
              setDateRange(dates);
            }}
          />
        </div>

        {videoListQuery.isLoading ? (
          <div className="flex min-h-44 flex-col items-center justify-center text-center">
            <p className="text-sm text-[var(--color-text-muted)]">Loading videos...</p>
          </div>
        ) : videoListQuery.isError ? (
          <div className="flex min-h-44 flex-col items-center justify-center text-center">
            <Alert type="error" showIcon title={getSafeErrorMessage(videoListQuery.error)} />
          </div>
        ) : visibleVideos.length === 0 ? (
          <div className="flex min-h-44 flex-col items-center justify-center text-center">
            <FileVideo className="h-8 w-8 text-[var(--color-text-muted)]" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium">No uploaded videos</p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Upload a video to see it here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {visibleVideos.map((video) => {
              const detectionStatus = getDetectionStatus(video);
              const detectionCompleted = Boolean(video.isDetectionCompleted);
              const detectionRunning = !detectionCompleted && isDetectionRunning(video);
              const accidentDetected = Boolean(video.accidentDetected);
              const detectRequested = detectingVideoIds.includes(video.id);
              return (
                <div key={video.id} className="py-4">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 items-start gap-3 lg:items-center">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-subtle)] text-[var(--color-primary)]">
                        <FileVideo className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p
                          className="break-anywhere line-clamp-2 text-sm font-medium sm:line-clamp-1"
                          title={video.filename}
                        >
                          {video.filename}
                        </p>
                        <p className="text-xs text-[var(--color-text-muted)]">
                          {formatFileSize(video.sizeBytes)} ·{' '}
                          {new Date(video.uploadedAt).toLocaleString()}
                        </p>
                        {video.description ? (
                          <p className="mt-1 truncate text-xs text-[var(--color-text-secondary)]">
                            {video.description}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:pl-[52px] lg:shrink-0 lg:flex-nowrap lg:justify-end lg:pl-0">
                      {detectionCompleted ? (
                        <StatusTag
                          color={accidentDetected ? 'red' : 'green'}
                          icon={
                            accidentDetected ? (
                              <CircleAlert className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            )
                          }
                        >
                          {accidentDetected ? 'Accident detected' : 'No accident'}
                        </StatusTag>
                      ) : detectionStatus === 'failed' && !detectionRunning ? (
                        <StatusTag color="red">Last detection failed</StatusTag>
                      ) : null}
                      {/* Buttons wrap as one group so they never split across lines. */}
                      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
                        {detectionCompleted ? (
                          <Button
                            variant={accidentDetected ? 'danger' : 'outline'}
                            size="small"
                            icon={<ScanSearch className="h-4 w-4" aria-hidden="true" />}
                            onClick={() => {
                              setResultsVideo(video);
                            }}
                          >
                            <span className="sm:hidden">Details</span>
                            <span className="hidden sm:inline">View details</span>
                          </Button>
                        ) : detectionRunning ? (
                          <Button variant="primary" size="small" loading disabled>
                            Detecting…
                          </Button>
                        ) : (
                          <Button
                            variant="primary"
                            size="small"
                            icon={<ScanSearch className="h-4 w-4" aria-hidden="true" />}
                            loading={detectRequested}
                            disabled={detectRequested}
                            onClick={() => {
                              void detectAccident(video.id, detectionStatus === 'failed');
                            }}
                          >
                            Detect
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="small"
                          aria-label="View video information"
                          icon={<Eye className="h-4 w-4" aria-hidden="true" />}
                          onClick={() => {
                            void openDetails(video);
                          }}
                        >
                          <span className="hidden sm:inline">View</span>
                        </Button>
                        <Button
                          variant="ghost"
                          danger
                          size="small"
                          aria-label="Delete video"
                          icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                          onClick={() => {
                            setDeleteVideo(video);
                          }}
                        >
                          <span className="hidden sm:inline">Delete</span>
                        </Button>
                      </div>
                    </div>
                  </div>

                  {detectionErrors[video.id] ? (
                    <Alert
                      className="mt-3"
                      type="error"
                      showIcon
                      title={detectionErrors[video.id]}
                    />
                  ) : null}

                  {detectionRunning ? (
                    <DetectionProgressBar videoId={video.id} status={detectionStatus} />
                  ) : null}
                </div>
              );
            })}
          </div>
        )}

        {videoListQuery.data ? (
          <div className="mt-4 flex justify-end">
            <Pagination
              current={videoListQuery.data.pagination.page || page}
              pageSize={videoListQuery.data.pagination.pageSize || pageSize}
              total={videoListQuery.data.pagination.totalItems}
              showSizeChanger
              responsive
              pageSizeOptions={[20, 50, 100]}
              onChange={(nextPage, nextPageSize) => {
                setPage(nextPage);
                setPageSize(nextPageSize);
              }}
            />
          </div>
        ) : null}
      </Card>

      <Modal
        title="Upload Video"
        open={uploadOpen}
        onCancel={closeUpload}
        footer={[
          <Button key="cancel" variant="outline" onClick={closeUpload}>
            Cancel
          </Button>,
          <Button
            key="upload"
            variant="primary"
            icon={<UploadCloud className="h-4 w-4" aria-hidden="true" />}
            onClick={addVideo}
            loading={uploadMutation.isPending}
            disabled={uploadMutation.isPending}
          >
            Upload Video
          </Button>,
        ]}
      >
        <div className="space-y-4">
          {error ? <Alert type="error" showIcon title={error} /> : null}
          {uploadMutation.isError ? (
            <Alert type="error" showIcon title={getSafeErrorMessage(uploadMutation.error)} />
          ) : null}
          <AntUpload.Dragger
            accept="video/*"
            maxCount={1}
            beforeUpload={(nativeFile) => {
              setSelectedFile(nativeFile);
              setPreviewUrl(URL.createObjectURL(nativeFile));
              setFile({
                uid: `${Date.now()}-${nativeFile.name}`,
                name: nativeFile.name,
                size: nativeFile.size,
                type: nativeFile.type,
                status: 'done',
                originFileObj: nativeFile,
              });
              setError(null);
              return false;
            }}
            fileList={file ? [file] : []}
            onRemove={() => {
              setFile(null);
              setSelectedFile(null);
              setPreviewUrl(null);
            }}
          >
            <div className="flex flex-col items-center py-5">
              <UploadCloud className="h-9 w-9 text-[var(--color-primary)]" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium">Click or drag a video to this area</p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                MP4, MOV, AVI or other supported video formats
              </p>
            </div>
          </AntUpload.Dragger>

          {previewUrl ? (
            <video
              key={previewUrl}
              src={previewUrl}
              controls
              playsInline
              preload="metadata"
              className="aspect-video w-full rounded-lg border border-[var(--color-border)] bg-black object-contain"
            >
              <track kind="captions" />
            </video>
          ) : null}

          <label className="block text-sm font-medium">
            Description
            <Textarea
              className="mt-1"
              rows={3}
              maxLength={1000}
              showCount
              placeholder="Optional description"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
              }}
            />
          </label>

          <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[var(--color-border)] p-3 text-sm">
            <div>
              <dt className="text-xs text-[var(--color-text-muted)]">Selected file</dt>
              <dd className="mt-1 truncate font-medium">{file?.name ?? 'No file selected'}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--color-text-muted)]">File size</dt>
              <dd className="mt-1 font-medium">
                {typeof file?.size === 'number' ? formatFileSize(file.size) : '—'}
              </dd>
            </div>
          </dl>
        </div>
      </Modal>

      <Modal
        title="Video details"
        open={detailsOpen}
        onCancel={() => {
          setDetailsOpen(false);
          setSelectedVideo(null);
        }}
        footer={[
          <Button
            key="close"
            variant="outline"
            onClick={() => {
              setDetailsOpen(false);
              setSelectedVideo(null);
            }}
          >
            Close
          </Button>,
          selectedVideo?.url ? (
            <a key="open" href={selectedVideo.url} target="_blank" rel="noreferrer">
              <Button variant="primary">Open video</Button>
            </a>
          ) : null,
        ]}
      >
        {detailsLoading ? (
          <p className="text-sm text-[var(--color-text-muted)]">Loading video details...</p>
        ) : selectedVideo ? (
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs text-[var(--color-text-muted)]">Filename</dt>
              <dd className="mt-1 font-medium">{selectedVideo.filename}</dd>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-xs text-[var(--color-text-muted)]">Size</dt>
                <dd className="mt-1">{formatFileSize(selectedVideo.sizeBytes)}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--color-text-muted)]">Content type</dt>
                <dd className="mt-1">{selectedVideo.contentType}</dd>
              </div>
            </div>
            <div>
              <dt className="text-xs text-[var(--color-text-muted)]">Description</dt>
              <dd className="mt-1">{selectedVideo.description || 'No description'}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--color-text-muted)]">Uploaded at</dt>
              <dd className="mt-1">{new Date(selectedVideo.uploadedAt).toLocaleString()}</dd>
            </div>
          </dl>
        ) : null}
      </Modal>

      <Modal
        title={resultsVideo ? `Detection results · ${resultsVideo.filename}` : 'Detection results'}
        open={Boolean(resultsVideo)}
        width={720}
        onCancel={() => {
          setResultsVideo(null);
        }}
        footer={[
          <Button
            key="close"
            variant="outline"
            onClick={() => {
              setResultsVideo(null);
            }}
          >
            Close
          </Button>,
        ]}
      >
        {resultsQuery.isLoading ? (
          <p className="text-sm text-[var(--color-text-muted)]">Loading detection results...</p>
        ) : resultsQuery.isError ? (
          <Alert type="error" showIcon title={getSafeErrorMessage(resultsQuery.error)} />
        ) : resultsQuery.data ? (
          <DetectionResultDetails result={resultsQuery.data} />
        ) : null}
      </Modal>

      <Modal
        title="Delete video"
        open={Boolean(deleteVideo)}
        onCancel={() => {
          setDeleteVideo(null);
        }}
        footer={[
          <Button
            key="cancel"
            variant="outline"
            onClick={() => {
              setDeleteVideo(null);
            }}
          >
            Cancel
          </Button>,
          <Button
            key="delete"
            variant="danger"
            icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
            loading={deleteMutation.isPending}
            disabled={deleteMutation.isPending}
            onClick={() => {
              if (deleteVideo) deleteMutation.mutate(deleteVideo.id);
            }}
          >
            Delete
          </Button>,
        ]}
      >
        <p className="text-sm text-[var(--color-text-secondary)]">
          Are you sure you want to delete{' '}
          <span className="font-medium text-[var(--color-text-primary)]">
            {deleteVideo?.filename}
          </span>
          ? This action cannot be undone.
        </p>
      </Modal>
    </PageContainer>
  );
}
