import { API_ENDPOINTS } from '@/constants/api.constants';
import { apiClient } from '@/lib/axios';
import type {
  ApiResponse,
  PaginatedResponse,
  PaginationMeta,
  VideoDetectionResult,
  VideoRecord,
} from '@/types';

export const VIDEO_DESCRIPTION_MAX_LENGTH = 1000;
const VIDEO_UPLOAD_TIMEOUT_MS = 10 * 60 * 1000;

export interface VideoListResult {
  items: VideoRecord[];
  pagination: PaginationMeta;
}

export const videoApi = {
  /**
   * POST /videos/upload as multipart/form-data: `file` (binary, required) and `description`
   * (optional, max 1000 chars).
   */
  async upload(
    file: File,
    description?: string,
    onProgress?: (percent: number) => void,
  ): Promise<VideoRecord> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    const trimmedDescription = description?.trim();
    if (trimmedDescription) {
      formData.append('description', trimmedDescription.slice(0, VIDEO_DESCRIPTION_MAX_LENGTH));
    }

    const response = await apiClient.post<ApiResponse<VideoRecord>>(
      API_ENDPOINTS.VIDEOS.UPLOAD,
      formData,
      {
        // The shared client defaults to application/json, which makes axios serialise FormData
        // into JSON (dropping the file). A multipart type keeps the FormData intact; axios then
        // removes the header so the browser sets it with the correct boundary.
        headers: { 'Content-Type': 'multipart/form-data' },
        // Videos routinely take longer than the default API timeout to upload.
        timeout: VIDEO_UPLOAD_TIMEOUT_MS,
        onUploadProgress: (event) => {
          if (onProgress && event.total) {
            onProgress(Math.round((event.loaded / event.total) * 100));
          }
        },
      },
    );
    return response.data.data;
  },

  async list(page = 1, pageSize = 20): Promise<VideoListResult> {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<VideoRecord>>>(
      API_ENDPOINTS.VIDEOS.MY_VIDEOS,
      { params: { page, pageSize } },
    );
    return {
      items: response.data.data.items,
      pagination: response.data.data.pagination,
    };
  },

  async getById(videoId: string): Promise<VideoRecord> {
    const response = await apiClient.get<ApiResponse<VideoRecord>>(
      API_ENDPOINTS.VIDEOS.BY_ID(videoId),
    );
    return response.data.data;
  },

  async delete(videoId: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.VIDEOS.BY_ID(videoId));
  },

  async detect(videoId: string, force = false): Promise<VideoDetectionResult> {
    const response = await apiClient.post<ApiResponse<VideoDetectionResult>>(
      API_ENDPOINTS.VIDEOS.DETECT(videoId),
      undefined,
      { params: { force } },
    );
    return response.data.data;
  },

  /** GET /admin/videos/{videoId}/results: the detection result for one video. */
  async getResults(videoId: string): Promise<VideoDetectionResult> {
    const response = await apiClient.get<ApiResponse<VideoDetectionResult>>(
      API_ENDPOINTS.VIDEOS.RESULTS(videoId),
    );
    return response.data.data;
  },
};
