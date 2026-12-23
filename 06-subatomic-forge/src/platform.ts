import { SaveData } from './types';

const SAVE_KEY = 'subatomic_forge_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestStage: 0,
  muted: false,
  showHints: true,
};

const memoryFallback = new Map<string, string>();
let cachedSave: SaveData = { ...DEFAULT_SAVE };

function safeParse(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  const obj = raw as Record<string, unknown>;
  return {
    schemaVersion: 1,
    highScore: typeof obj.highScore === 'number' && Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(obj.highScore)) : 0,
    bestStage: typeof obj.bestStage === 'number' && Number.isFinite(obj.bestStage) ? Math.max(0, Math.floor(obj.bestStage)) : 0,
    muted: typeof obj.muted === 'boolean' ? obj.muted : false,
    showHints: typeof obj.showHints === 'boolean' ? obj.showHints : true,
  };
}

export function getCachedSave(): SaveData {
  return cachedSave;
}

export async function hydrateSave(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  try {
    if (storage) {
      const result = await Promise.race([
        storage.get<SaveData>(SAVE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (result) {
        cachedSave = safeParse(result);
        return cachedSave;
      }
    } else {
      try {
        const str = window.localStorage.getItem(SAVE_KEY) ?? memoryFallback.get(SAVE_KEY);
        if (str) {
          cachedSave = safeParse(JSON.parse(str));
          return cachedSave;
        }
      } catch {
        const str = memoryFallback.get(SAVE_KEY);
        if (str) {
          cachedSave = safeParse(JSON.parse(str));
          return cachedSave;
        }
      }
    }
  } catch {
    // Non-fatal fallback
  }
  return cachedSave;
}

export function persistSave(patch: Partial<SaveData>): void {
  cachedSave = {
    ...cachedSave,
    ...patch,
    highScore: Math.max(cachedSave.highScore, patch.highScore ?? 0),
    bestStage: Math.max(cachedSave.bestStage, patch.bestStage ?? 0),
  };

  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(SAVE_KEY, cachedSave).catch(() => {});
  } else {
    const serialized = JSON.stringify(cachedSave);
    memoryFallback.set(SAVE_KEY, serialized);
    try {
      window.localStorage.setItem(SAVE_KEY, serialized);
    } catch {
      // Sandboxed iframe without localStorage
    }
  }
}

export function registerAutoSave(getSnapshot: () => Partial<SaveData>): () => void {
  const storage = window.pillowfort?.storage;
  if (!storage?.onAutoSave) {
    return () => {};
  }
  return storage.onAutoSave(
    () => {
      const snap = getSnapshot();
      cachedSave = {
        ...cachedSave,
        ...snap,
        highScore: Math.max(cachedSave.highScore, snap.highScore ?? 0),
        bestStage: Math.max(cachedSave.bestStage, snap.bestStage ?? 0),
      };
      return { [SAVE_KEY]: cachedSave };
    },
    { intervalMs: 10000 }
  );
}
