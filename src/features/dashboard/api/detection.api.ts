import { API_ENDPOINTS } from '@/constants/api.constants';
import { apiClient } from '@/lib/axios';
import type {
  ApiResponse,
  DetectionDashboard,
  DetectionMapResult,
  OngoingDetection,
  PaginatedResponse,
} from '@/types';

export type DetectionStatusFilter = 'pending' | 'processing' | 'completed' | 'failed';
export type DetectionSortOrder = 'newest' | 'oldest';

export interface DetectionListParams {
  page: number;
  pageSize: number;
  sort: DetectionSortOrder;
  status?: DetectionStatusFilter;
  accidentDetected?: boolean;
  videoId?: string;
  fromDate?: string;
  toDate?: string;
}

export interface DetectionMapParams {
  mine: boolean;
  limit: number;
  fromDate?: string;
  toDate?: string;
}

export const detectionApi = {
  async getDashboard(recentLimit = 5, days = 7): Promise<DetectionDashboard> {
    const response = await apiClient.get<ApiResponse<DetectionDashboard>>(
      API_ENDPOINTS.DETECTIONS.DASHBOARD,
      { params: { recentLimit, days } },
    );
    return response.data.data;
  },

  async getOngoing(page = 1, pageSize = 20): Promise<PaginatedResponse<OngoingDetection>> {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<OngoingDetection>>>(
      API_ENDPOINTS.DETECTIONS.ONGOING,
      { params: { page, pageSize } },
    );
    return response.data.data;
  },

  async list(params: DetectionListParams): Promise<PaginatedResponse<OngoingDetection>> {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<OngoingDetection>>>(
      API_ENDPOINTS.DETECTIONS.LIST,
      {
        params: {
          ...params,
          videoId: params.videoId?.trim() || undefined,
        },
      },
    );
    return response.data.data;
  },

  async getMap(params: DetectionMapParams): Promise<DetectionMapResult> {
    const response = await apiClient.get<ApiResponse<DetectionMapResult>>(
      API_ENDPOINTS.DETECTIONS.MAP,
      { params },
    );
    return response.data.data;
  },
};
