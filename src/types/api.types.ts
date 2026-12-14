export type SortOrder = 'asc' | 'desc';

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNext?: boolean;
  hasPrevious?: boolean;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: SortOrder;
}

/** SafeRoad success envelope: every backend data endpoint responds with `{ data, message? }`. */
export interface ApiResponse<TData> {
  data: TData;
  message?: string | null;
  meta?: Record<string, unknown>;
}

/** SafeRoad error envelope: every non-2xx backend response has this shape. */
export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: unknown;
    requestId?: string | null;
  };
}

export interface PaginatedResponse<TItem> {
  items: TItem[];
  pagination: PaginationMeta;
}

export interface VideoRecord {
  id: string;
  ownerId: string;
  filename: string;
  contentType: string;
  sizeBytes: number;
  url: string;
  description: string | null;
  uploadedAt: string;
  createdAt: string;
  /** Latest detection run for this video; absent on videos that were never checked. */
  detectionStatus?: string | null;
  isDetectionCompleted?: boolean;
  accidentDetected?: boolean | null;
}

export interface AccidentTimestamp {
  startSeconds: number;
  endSeconds: number;
  peakSeconds: number;
  confidence: number;
  frameHits: number;
}

export interface VideoDetectionResult {
  id: string;
  videoId: string;
  userId: string;
  detectionStatus: string;
  progress: number;
  accidentDetected: boolean;
  confidenceScore: number;
  accidentTimestamps: AccidentTimestamp[];
  processedVideoPath: string | null;
  location: {
    latitude: number;
    longitude: number;
    name: string;
    source: string;
  } | null;
  errorMessage: string | null;
  warnings: string[];
  modelName: string | null;
  confidenceThreshold: number | null;
  sampleFps: number | null;
  videoDurationSeconds: number | null;
  framesAnalyzed: number | null;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
}

export interface OngoingDetection extends VideoDetectionResult {
  modelSource?: string | null;
  video?: {
    id: string;
    filename: string;
    url: string;
    uploadedAt: string;
  };
  user?: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
  };
}

export interface DetectionDashboardSummary {
  totalVideos: number;
  uncheckedVideos: number;
  totalChecks: number;
  completed: number;
  failed: number;
  ongoing: number;
  accidentsDetected: number;
  noAccidents: number;
  accidentEvents: number;
  highestConfidence: number;
  lastCompletedAt: string | null;
}

export interface DetectionAccidentLocation {
  detectionId: string;
  videoId: string;
  latitude: number;
  longitude: number;
  locationName: string;
  locationSource: string;
  confidenceScore: number;
  accidentCount: number;
  firstAccidentSeconds: number;
  detectedAt: string;
  videoFilename: string;
  reportedBy: string;
}

export interface DetectionDashboardActivity {
  date: string;
  checks: number;
  accidents: number;
}

export interface DetectionDashboard {
  summary: DetectionDashboardSummary;
  recentCompleted: OngoingDetection[];
  recentAccidents: OngoingDetection[];
  ongoing: OngoingDetection[];
  accidentLocations: DetectionAccidentLocation[];
  activity: DetectionDashboardActivity[];
  timezone: string;
}

export interface DetectionMapLocation {
  id: string;
  latitude: number;
  longitude: number;
  locationName: string;
  locationSource: string;
  confidenceScore: number;
  accidentCount: number;
  detectedAt: string;
  isMine: boolean;
  videoId: string;
}

export interface DetectionMapResult {
  total: number;
  locations: DetectionMapLocation[];
}

export type FieldErrorMap = Record<string, string[]>;

export interface ApiError extends Error {
  name: 'ApiError';
  status: number;
  code: string;
  fieldErrors?: FieldErrorMap;
  requestId?: string;
  isNetworkError: boolean;
}
