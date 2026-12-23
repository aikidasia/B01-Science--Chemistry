import type { SaveData } from './types';

const SAVE_KEY = 'burette_balance_save_v1';
const HIGH_SCORE_KEY = 'high_score';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestStars: {},
  highScore: 0,
  muted: false,
  highestUnlocked: 0,
};

const memoryFallback = new Map<string, string>();

function readLocalFallback(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const mem = memoryFallback.get(key);
    return mem ? JSON.parse(mem) : null;
  }
}

function writeLocalFallback(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    memoryFallback.set(key, serialized);
  }
}

export async function loadSaveData(): Promise<SaveData> {
  let raw: unknown = null;
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 600));
      raw = await Promise.race([storage.get<SaveData>(SAVE_KEY, undefined), timeout]);
    } catch {
      raw = null;
    }
  } else {
    raw = readLocalFallback(SAVE_KEY);
  }

  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }

  const obj = raw as Partial<SaveData>;
  const bestStars: Record<number, number> = {};
  if (obj.bestStars && typeof obj.bestStars === 'object') {
    for (const [k, v] of Object.entries(obj.bestStars)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && typeof v === 'number' && Number.isFinite(v)) {
        bestStars[idx] = Math.max(0, Math.min(3, Math.round(v)));
      }
    }
  }

  return {
    schemaVersion: 1,
    bestStars,
    highScore: typeof obj.highScore === 'number' && Number.isFinite(obj.highScore) ? obj.highScore : 0,
    muted: Boolean(obj.muted),
    highestUnlocked:
      typeof obj.highestUnlocked === 'number' && Number.isFinite(obj.highestUnlocked)
        ? Math.max(0, Math.floor(obj.highestUnlocked))
        : 0,
  };
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(SAVE_KEY, data);
      await storage.set(HIGH_SCORE_KEY, data.highScore);
    } catch {
      // Ignore storage quota / transient iframe IPC errors
    }
  } else {
    writeLocalFallback(SAVE_KEY, data);
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => {
        const snap = getSnapshot();
        return {
          [SAVE_KEY]: snap,
          [HIGH_SCORE_KEY]: snap.highScore,
        };
      },
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
