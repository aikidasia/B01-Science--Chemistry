import { SaveData } from './types';

const STORAGE_KEY = 'mole_bridge_save_v1';
const memFallback = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completedLevels: [],
  currentLevelId: 1,
  score: 0,
  muted: false,
};

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, completedLevels: [] };
  }
  const obj = raw as Partial<SaveData>;
  const completed = Array.isArray(obj.completedLevels)
    ? obj.completedLevels.filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 1 && n <= 8)
    : [];
  const currentLevelId =
    typeof obj.currentLevelId === 'number' && Number.isFinite(obj.currentLevelId)
      ? Math.max(1, Math.min(8, Math.round(obj.currentLevelId)))
      : 1;
  const score =
    typeof obj.score === 'number' && Number.isFinite(obj.score) && obj.score >= 0
      ? Math.round(obj.score)
      : 0;
  return {
    schemaVersion: 1,
    completedLevels: Array.from(new Set(completed)).sort((a, b) => a - b),
    currentLevelId,
    score,
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      const raw = await Promise.race([
        pfStorage.get<unknown>(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return hydrateSave(raw);
    }
  } catch {
    // Fall through to local/memory fallback
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return hydrateSave(JSON.parse(stored));
    }
  } catch {
    const mem = memFallback.get(STORAGE_KEY);
    if (mem) {
      try {
        return hydrateSave(JSON.parse(mem));
      } catch {
        // ignore
      }
    }
  }
  return { ...DEFAULT_SAVE, completedLevels: [] };
}

export function persistSaveData(data: SaveData): void {
  const clean = hydrateSave(data);
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      void pfStorage.set(STORAGE_KEY, clean);
      return;
    }
  } catch {
    // fallback
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  } catch {
    memFallback.set(STORAGE_KEY, JSON.stringify(clean));
  }
}

export function registerAutoSave(getData: () => SaveData): () => void {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.onAutoSave) {
      return pfStorage.onAutoSave(() => ({ [STORAGE_KEY]: hydrateSave(getData()) }), {
        intervalMs: 10000,
      });
    }
  } catch {
    // ignore
  }
  return () => {};
}
