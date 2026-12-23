const memoryStore = new Map<string, unknown>();

export interface PersistedProgress {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  unlockedCodex: string[];
}

const DEFAULT_PROGRESS: PersistedProgress = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 1,
  unlockedCodex: [],
};

const STORAGE_KEY = 'metallic_sea_progress_v1';

async function readKey<T>(key: string, fallback: T): Promise<T> {
  const pf = window.pillowfort?.storage;
  if (pf) {
    try {
      const res = await Promise.race([
        pf.get<T>(key, fallback),
        new Promise<T>((resolve) => setTimeout(() => resolve(fallback), 350)),
      ]);
      return res ?? fallback;
    } catch {
      return fallback;
    }
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // Sandboxed iframe without localStorage access
  }
  return (memoryStore.get(key) as T) ?? fallback;
}

async function writeKey(key: string, value: unknown): Promise<void> {
  memoryStore.set(key, value);
  const pf = window.pillowfort?.storage;
  if (pf) {
    try {
      await pf.set(key, value);
      return;
    } catch {
      // Fallback below
    }
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

export async function loadProgress(): Promise<PersistedProgress> {
  const raw = await readKey<Partial<PersistedProgress> | null>(STORAGE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROGRESS, unlockedCodex: [] };
  }
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
    bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(1, Number(raw.bestStreak)) : 1,
    unlockedCodex: Array.isArray(raw.unlockedCodex)
      ? raw.unlockedCodex.filter((id): id is string => typeof id === 'string')
      : [],
  };
}

export async function saveProgress(progress: PersistedProgress): Promise<void> {
  await writeKey(STORAGE_KEY, progress);
}

export function registerAutoSave(getSnapshot: () => PersistedProgress): () => void {
  const pf = window.pillowfort?.storage;
  if (pf?.onAutoSave) {
    return pf.onAutoSave(
      () => ({
        [STORAGE_KEY]: getSnapshot(),
      }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
