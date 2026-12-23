import type { SavedProgress } from './types';

const STORAGE_KEY = 'aero_thermal_rally_progress_v1';
const memoryStore = new Map<string, string>();

const DEFAULT_PROGRESS: SavedProgress = {
  bestScore: 0,
  bestTimeSec: null,
  victories: 0,
};

let cachedProgress: SavedProgress = { ...DEFAULT_PROGRESS };

export function getCachedProgress(): SavedProgress {
  return { ...cachedProgress };
}

export async function hydrateProgress(): Promise<SavedProgress> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      const loaded = await Promise.race([
        pfStorage.get<SavedProgress>(STORAGE_KEY, DEFAULT_PROGRESS),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
      ]);
      if (loaded && typeof loaded.bestScore === 'number') {
        cachedProgress = {
          bestScore: loaded.bestScore,
          bestTimeSec: typeof loaded.bestTimeSec === 'number' ? loaded.bestTimeSec : null,
          victories: typeof loaded.victories === 'number' ? loaded.victories : 0,
        };
        return { ...cachedProgress };
      }
    } else {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY) ?? memoryStore.get(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SavedProgress>;
          cachedProgress = {
            bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
            bestTimeSec: typeof parsed.bestTimeSec === 'number' ? parsed.bestTimeSec : null,
            victories: typeof parsed.victories === 'number' ? parsed.victories : 0,
          };
        }
      } catch {
        const raw = memoryStore.get(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SavedProgress>;
          cachedProgress = {
            bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
            bestTimeSec: typeof parsed.bestTimeSec === 'number' ? parsed.bestTimeSec : null,
            victories: typeof parsed.victories === 'number' ? parsed.victories : 0,
          };
        }
      }
    }
  } catch {
    // Keep default progress on storage error
  }
  return { ...cachedProgress };
}

export async function saveRunProgress(
  score: number,
  elapsedSec: number,
  victory: boolean
): Promise<SavedProgress> {
  const next: SavedProgress = {
    bestScore: Math.max(cachedProgress.bestScore, Math.round(score)),
    bestTimeSec:
      victory && (cachedProgress.bestTimeSec === null || elapsedSec < cachedProgress.bestTimeSec)
        ? Math.round(elapsedSec * 10) / 10
        : cachedProgress.bestTimeSec,
    victories: cachedProgress.victories + (victory ? 1 : 0),
  };
  cachedProgress = next;

  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      await pfStorage.set(STORAGE_KEY, next);
    } else {
      const serialized = JSON.stringify(next);
      memoryStore.set(STORAGE_KEY, serialized);
      try {
        window.localStorage.setItem(STORAGE_KEY, serialized);
      } catch {
        // Sandboxed iframe without pillowfort storage
      }
    }
  } catch {
    // Ignore storage write errors
  }
  return { ...next };
}

export function isTouchPrimary(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(pointer: coarse)')?.matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0
  );
}
