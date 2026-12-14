/**
 * React Query key roots shared by pages and the realtime sync layer. Pages build their full keys
 * from these (adding params), and realtime events invalidate by prefix, so the two stay in sync.
 */
export const QUERY_KEYS = {
  myVideos: ['videos', 'my-videos'] as const,
  videoResults: (videoId?: string) =>
    videoId ? (['videos', 'results', videoId] as const) : (['videos', 'results'] as const),
  detectionsList: ['detections', 'list'] as const,
  detectionsOngoing: ['detections', 'ongoing'] as const,
  detectionsDashboard: ['detections', 'dashboard'] as const,
  detectionsMap: ['detections', 'map'] as const,
  cameras: ['cameras', 'list'] as const,
  camerasSummary: ['cameras', 'summary'] as const,
  camera: (cameraId: string) => ['cameras', 'detail', cameraId] as const,
  incidents: ['cameras', 'incidents', 'list'] as const,
  incident: (incidentId: string) => ['cameras', 'incidents', 'detail', incidentId] as const,
  notifications: ['notifications', 'list'] as const,
  notificationsUnreadCount: ['notifications', 'unread-count'] as const,
  currentUser: ['users', 'me'] as const,
} as const;
