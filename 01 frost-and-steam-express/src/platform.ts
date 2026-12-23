import { SaveData } from './types';

const STORAGE_KEY = 'frost_steam_express_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestRound: 1,
  muted: false,
};

const memFallback = new Map<string, string>();

let cachedSave: SaveData = { ...DEFAULT_SAVE };

export function getCachedSave(): SaveData {
  return cachedSave;
}

export async function hydrateSave(): Promise<SaveData> {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      const raw = await Promise.race([
        storage.get<Partial<SaveData> | null>(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (raw && typeof raw === 'object') {
        cachedSave = normalizeSave(raw);
        return cachedSave;
      }
    } else {
      try {
        const text = window.localStorage.getItem(STORAGE_KEY) ?? memFallback.get(STORAGE_KEY);
        if (text) {
          cachedSave = normalizeSave(JSON.parse(text));
          return cachedSave;
        }
      } catch {
        const text = memFallback.get(STORAGE_KEY);
        if (text) {
          cachedSave = normalizeSave(JSON.parse(text));
        }
      }
    }
  } catch {
    // Ignore storage read failure; keep defaults
  }
  return cachedSave;
}

export function persistSave(partial: Partial<SaveData>): void {
  cachedSave = normalizeSave({ ...cachedSave, ...partial });
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(STORAGE_KEY, cachedSave).catch(() => {});
  } else {
    const encoded = JSON.stringify(cachedSave);
    memFallback.set(STORAGE_KEY, encoded);
    try {
      window.localStorage.setItem(STORAGE_KEY, encoded);
    } catch {
      // Sandboxed iframe fallback already saved in memFallback
    }
  }
}

export function registerAutoSave(getSnapshot: () => Partial<SaveData>): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => {
        cachedSave = normalizeSave({ ...cachedSave, ...getSnapshot() });
        return { [STORAGE_KEY]: cachedSave };
      },
      { intervalMs: 10000 }
    );
  }
  return () => {};
}

function normalizeSave(raw: Partial<SaveData>): SaveData {
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Math.max(0, Math.floor(raw.highScore!)) : 0,
    bestRound: Number.isFinite(raw.bestRound) ? Math.max(1, Math.floor(raw.bestRound!)) : 1,
    muted: Boolean(raw.muted),
  };
}
