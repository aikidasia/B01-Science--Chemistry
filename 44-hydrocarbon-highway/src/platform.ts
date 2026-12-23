import type { SavedProgress } from './types';

const STORAGE_KEY = 'hydrocarbon_highway_save_v1';
const memStore = new Map<string, string>();

const DEFAULT_PROGRESS: SavedProgress = {
  bestScore: 0,
  highestOrder: 1,
  clampLevel: 0,
  muted: false,
};

function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memStore.get(key) ?? null;
  }
}

function safeLocalSet(key: string, value: string): void {
  memStore.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sandboxed iframe without localStorage; memory fallback is already updated.
  }
}

export async function loadProgress(): Promise<SavedProgress> {
  try {
    const pfStorage = window.pillowfort?.storage;
    let raw: string | null = null;
    if (pfStorage) {
      raw = await Promise.race([
        pfStorage.getItem(STORAGE_KEY),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 350)),
      ]);
    } else {
      raw = safeLocalGet(STORAGE_KEY);
    }
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      highestOrder: typeof parsed.highestOrder === 'number' ? parsed.highestOrder : 1,
      clampLevel: typeof parsed.clampLevel === 'number' ? parsed.clampLevel : 0,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: SavedProgress): void {
  const serialized = JSON.stringify(progress);
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage) {
    pfStorage.setItem(STORAGE_KEY, serialized).catch(() => {
      safeLocalSet(STORAGE_KEY, serialized);
    });
  } else {
    safeLocalSet(STORAGE_KEY, serialized);
  }
}
