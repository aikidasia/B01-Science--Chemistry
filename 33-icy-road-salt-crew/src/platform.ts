const memStore = new Map<string, string>();

export interface SavedProgress {
  bestScore: number;
  highestShiftCleared: number;
}

const STORAGE_KEY = 'icy_road_salt_crew_v1';

export async function loadProgress(): Promise<SavedProgress> {
  const fallback: SavedProgress = { bestScore: 0, highestShiftCleared: 0 };
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.get) {
      const val = await Promise.race([
        pfStorage.get(STORAGE_KEY),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 350)),
      ]);
      if (val && typeof val === 'object') {
        const v = val as Partial<SavedProgress>;
        return {
          bestScore: typeof v.bestScore === 'number' ? v.bestScore : 0,
          highestShiftCleared:
            typeof v.highestShiftCleared === 'number' ? v.highestShiftCleared : 0,
        };
      }
    }
  } catch {
    // Fall through to safe local fallback
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? memStore.get(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedProgress>;
      return {
        bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
        highestShiftCleared:
          typeof parsed.highestShiftCleared === 'number' ? parsed.highestShiftCleared : 0,
      };
    }
  } catch {
    const raw = memStore.get(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Partial<SavedProgress>;
        return {
          bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
          highestShiftCleared:
            typeof parsed.highestShiftCleared === 'number' ? parsed.highestShiftCleared : 0,
        };
      } catch {
        return fallback;
      }
    }
  }
  return fallback;
}

export async function saveProgress(progress: SavedProgress): Promise<void> {
  const serialized = JSON.stringify(progress);
  memStore.set(STORAGE_KEY, serialized);
  try {
    if (window.pillowfort?.storage?.set) {
      await window.pillowfort.storage.set(STORAGE_KEY, progress);
      return;
    }
  } catch {
    // Fallback below
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Sandboxed iframe — in-memory store already updated
  }
}
