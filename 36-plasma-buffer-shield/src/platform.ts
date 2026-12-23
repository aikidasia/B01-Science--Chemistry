import type { SavedRecords } from './types';

const DEFAULT_RECORDS: SavedRecords = {
  highScore: 0,
  bestWave: 1,
  muted: false,
};

const memFallback = new Map<string, unknown>();

function readLocalFallback<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw != null) return JSON.parse(raw) as T;
  } catch {
    if (memFallback.has(key)) return memFallback.get(key) as T;
  }
  return fallback;
}

function writeLocalFallback(key: string, value: unknown): void {
  memFallback.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sandboxed iframe without localStorage; memory fallback already set.
  }
}

export async function loadRecords(): Promise<SavedRecords> {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      const [hs, bw, muted] = await Promise.race([
        Promise.all([
          storage.get<number>('high_score', 0),
          storage.get<number>('best_wave', 1),
          storage.get<boolean>('muted', false),
        ]),
        new Promise<[number, number, boolean]>((resolve) =>
          setTimeout(() => resolve([0, 1, false]), 800)
        ),
      ]);
      return {
        highScore: Number.isFinite(hs) ? Math.max(0, Number(hs)) : 0,
        bestWave: Number.isFinite(bw) ? Math.max(1, Number(bw)) : 1,
        muted: Boolean(muted),
      };
    }
  } catch {
    // Fall through to local fallback
  }

  return {
    highScore: Number(readLocalFallback('pbs_high_score', DEFAULT_RECORDS.highScore)) || 0,
    bestWave: Number(readLocalFallback('pbs_best_wave', DEFAULT_RECORDS.bestWave)) || 1,
    muted: Boolean(readLocalFallback('pbs_muted', DEFAULT_RECORDS.muted)),
  };
}

export async function saveRecords(records: SavedRecords): Promise<void> {
  const clean: SavedRecords = {
    highScore: Number.isFinite(records.highScore) ? Math.max(0, Math.floor(records.highScore)) : 0,
    bestWave: Number.isFinite(records.bestWave) ? Math.max(1, Math.floor(records.bestWave)) : 1,
    muted: Boolean(records.muted),
  };

  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      await Promise.all([
        storage.set('high_score', clean.highScore),
        storage.set('best_wave', clean.bestWave),
        storage.set('muted', clean.muted),
      ]);
      return;
    }
  } catch {
    // Ignore storage error and use fallback
  }

  writeLocalFallback('pbs_high_score', clean.highScore);
  writeLocalFallback('pbs_best_wave', clean.bestWave);
  writeLocalFallback('pbs_muted', clean.muted);
}

export function registerAutoSave(getRecords: () => SavedRecords): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => {
        const rec = getRecords();
        return {
          high_score: Math.max(0, Math.floor(rec.highScore)),
          best_wave: Math.max(1, Math.floor(rec.bestWave)),
          muted: Boolean(rec.muted),
        };
      },
      { intervalMs: 10000 }
    );
  }
  return () => {};
}
