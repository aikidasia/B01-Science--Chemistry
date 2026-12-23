import { SaveData } from './types';

const STORAGE_KEY = 'molarity_mixer_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestShiftScore: 0,
  bestEndlessScore: 0,
  totalBatchesPrepared: 0,
  muted: false,
};

const memFallback = new Map<string, unknown>();

let cachedSave: SaveData = { ...DEFAULT_SAVE };

function mergeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  const r = raw as Partial<SaveData>;
  return {
    schemaVersion: 1,
    bestShiftScore: Number.isFinite(r.bestShiftScore) ? Math.max(0, r.bestShiftScore!) : 0,
    bestEndlessScore: Number.isFinite(r.bestEndlessScore) ? Math.max(0, r.bestEndlessScore!) : 0,
    totalBatchesPrepared: Number.isFinite(r.totalBatchesPrepared)
      ? Math.max(0, r.totalBatchesPrepared!)
      : 0,
    muted: Boolean(r.muted),
  };
}

export async function hydrateSaveData(): Promise<SaveData> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      const result = await Promise.race([
        pfStorage.get<unknown>(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
      ]);
      cachedSave = mergeSave(result);
      return cachedSave;
    }
  } catch {
    // Fall through to local/memory fallback
  }

  try {
    const rawStr = window.localStorage.getItem(STORAGE_KEY);
    if (rawStr) {
      cachedSave = mergeSave(JSON.parse(rawStr));
      return cachedSave;
    }
  } catch {
    // Sandboxed iframe localStorage SecurityError -> use in-memory Map
  }

  if (memFallback.has(STORAGE_KEY)) {
    cachedSave = mergeSave(memFallback.get(STORAGE_KEY));
  }
  return cachedSave;
}

export function getCachedSave(): SaveData {
  return cachedSave;
}

export async function persistSaveData(patch: Partial<SaveData>): Promise<SaveData> {
  cachedSave = mergeSave({ ...cachedSave, ...patch });
  memFallback.set(STORAGE_KEY, cachedSave);

  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      await pfStorage.set(STORAGE_KEY, cachedSave);
      return cachedSave;
    }
  } catch {
    // Ignore storage bridge errors
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cachedSave));
  } catch {
    // Ignore sandboxed localStorage errors
  }
  return cachedSave;
}

export function registerAutoSave(getSnapshot: () => Partial<SaveData>): () => void {
  const pfStorage = window.pillowfort?.storage;
  if (!pfStorage?.onAutoSave) {
    return () => {};
  }
  try {
    return pfStorage.onAutoSave(
      () => {
        cachedSave = mergeSave({ ...cachedSave, ...getSnapshot() });
        return { [STORAGE_KEY]: cachedSave };
      },
      { intervalMs: 12000 }
    );
  } catch {
    return () => {};
  }
}
