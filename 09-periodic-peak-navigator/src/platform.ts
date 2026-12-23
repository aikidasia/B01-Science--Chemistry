import type { PersistentProgress } from './types.js';

const STORAGE_KEY = 'periodic_peak_progress_v1';

const DEFAULT_PROGRESS: PersistentProgress = {
  schemaVersion: 1,
  highScore: 0,
  highestSector: 0,
  muted: false,
};

const memoryFallback = new Map<string, string>();

function readLocalFallback(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const raw = memoryFallback.get(key);
    return raw ? JSON.parse(raw) : null;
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

export async function loadProgress(): Promise<PersistentProgress> {
  try {
    const storage = window.pillowfort?.storage;
    const raw = storage
      ? await Promise.race([
          storage.get<Partial<PersistentProgress>>(STORAGE_KEY, undefined),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
        ])
      : (readLocalFallback(STORAGE_KEY) as Partial<PersistentProgress> | null);

    if (!raw || typeof raw !== 'object') {
      return { ...DEFAULT_PROGRESS };
    }
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      highestSector: Number.isFinite(raw.highestSector) ? Math.max(0, Number(raw.highestSector)) : 0,
      muted: Boolean(raw.muted),
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export async function saveProgress(progress: PersistentProgress): Promise<void> {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      await storage.set(STORAGE_KEY, progress);
    } else {
      writeLocalFallback(STORAGE_KEY, progress);
    }
  } catch {
    // Never break gameplay on storage error
  }
}

export function registerAutoSave(getProgress: () => PersistentProgress): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [STORAGE_KEY]: getProgress() }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}

export function hapticPulse(ms = 14): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore on unsupported platforms
  }
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia?.('(pointer: coarse)').matches ?? false;
  } catch {
    return false;
  }
}
