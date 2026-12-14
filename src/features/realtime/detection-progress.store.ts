import { create } from 'zustand';

/**
 * Live detection progress pushed by `detection.progress` events, keyed by video id. Kept in local
 * state only (never refetched); entries are removed when the run completes or fails.
 */
interface DetectionProgressState {
  progressByVideoId: Record<string, number>;
  setProgress: (videoId: string, progress: number) => void;
  clearProgress: (videoId: string) => void;
  reset: () => void;
}

export const useDetectionProgressStore = create<DetectionProgressState>((set) => ({
  progressByVideoId: {},
  setProgress: (videoId, progress) => {
    const clamped = Math.min(100, Math.max(0, Math.round(progress)));
    set((state) => ({ progressByVideoId: { ...state.progressByVideoId, [videoId]: clamped } }));
  },
  clearProgress: (videoId) => {
    set((state) => {
      if (!(videoId in state.progressByVideoId)) {
        return state;
      }
      const { [videoId]: _removed, ...rest } = state.progressByVideoId;
      return { progressByVideoId: rest };
    });
  },
  reset: () => {
    set({ progressByVideoId: {} });
  },
}));

export const useDetectionProgress = (videoId: string): number | undefined =>
  useDetectionProgressStore((state) => state.progressByVideoId[videoId]);
