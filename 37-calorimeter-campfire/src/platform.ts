const memStore = new Map<string, string>();

export interface SavedProgress {
  starsByChallenge: Record<number, number>;
  bestScore: number;
}

const STORAGE_KEY = 'calorimeter_campfire_progress_v1';

export async function loadProgress(): Promise<SavedProgress> {
  const fallback: SavedProgress = { starsByChallenge: {}, bestScore: 0 };
  try {
    if (window.pillowfort?.storage) {
      const data = await Promise.race([
        window.pillowfort.storage.get<SavedProgress>(STORAGE_KEY, fallback),
        new Promise<SavedProgress>((resolve) => setTimeout(() => resolve(fallback), 800)),
      ]);
      if (data && typeof data === 'object') {
        return {
          starsByChallenge: data.starsByChallenge ?? {},
          bestScore: typeof data.bestScore === 'number' ? data.bestScore : 0,
        };
      }
      return fallback;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? memStore.get(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as SavedProgress;
    return {
      starsByChallenge: parsed.starsByChallenge ?? {},
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
    };
  } catch {
    const raw = memStore.get(STORAGE_KEY);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as SavedProgress;
    } catch {
      return fallback;
    }
  }
}

export async function saveProgress(progress: SavedProgress): Promise<void> {
  const serialized = JSON.stringify(progress);
  memStore.set(STORAGE_KEY, serialized);
  try {
    if (window.pillowfort?.storage) {
      await window.pillowfort.storage.set(STORAGE_KEY, progress);
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Sandboxed iframe without platform storage: keep in-memory copy
  }
}
