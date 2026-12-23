import type { SaveData } from './types';

const STORAGE_KEY = 'alchemist_sift_brew_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestCrystals: 0,
  totalJarsPurified: 0,
  muted: false,
};

const memoryFallback = new Map<string, string>();

function readLocalFallback(): SaveData | null {
  try {
    const raw = window.localStorage?.getItem(STORAGE_KEY) ?? memoryFallback.get(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SaveData;
  } catch {
    const mem = memoryFallback.get(STORAGE_KEY);
    if (!mem) return null;
    try {
      return JSON.parse(mem) as SaveData;
    } catch {
      return null;
    }
  }
}

function writeLocalFallback(data: SaveData): void {
  const serialized = JSON.stringify(data);
  memoryFallback.set(STORAGE_KEY, serialized);
  try {
    window.localStorage?.setItem(STORAGE_KEY, serialized);
  } catch {
    // Sandboxed iframe — keep in-memory fallback silently
  }
}

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  const obj = raw as Record<string, unknown>;
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
    bestCrystals: Number.isFinite(obj.bestCrystals) ? Math.max(0, Number(obj.bestCrystals)) : 0,
    totalJarsPurified: Number.isFinite(obj.totalJarsPurified)
      ? Math.max(0, Number(obj.totalJarsPurified))
      : 0,
    muted: typeof obj.muted === 'boolean' ? obj.muted : false,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const result = await Promise.race([
        storage.get<SaveData>(STORAGE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (result) return sanitizeSave(result);
    } catch {
      // Fall through to default
    }
  }
  return sanitizeSave(readLocalFallback());
}

export function saveProgress(data: SaveData): void {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(STORAGE_KEY, clean).catch(() => {});
  } else {
    writeLocalFallback(clean);
  }
}

export function registerAutoSave(getData: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [STORAGE_KEY]: sanitizeSave(getData()) }),
      { intervalMs: 10000 }
    );
  }
  return () => {};
}
