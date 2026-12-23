import { SaveData } from './types';

const STORAGE_KEY = 'depth_gas_blender_save_v1';

const DEFAULT_SAVE: SaveData = {
  highScore: 0,
  bestMission: 0,
  muted: false,
};

const memoryFallback = new Map<string, string>();

function readLocalFallback(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return sanitizeSave(JSON.parse(raw));
  } catch {
    const mem = memoryFallback.get(STORAGE_KEY);
    if (mem) {
      try {
        return sanitizeSave(JSON.parse(mem));
      } catch {
        // ignore
      }
    }
  }
  return { ...DEFAULT_SAVE };
}

function writeLocalFallback(data: SaveData): void {
  const serialized = JSON.stringify(data);
  memoryFallback.set(STORAGE_KEY, serialized);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // sandboxed iframe without localStorage
  }
}

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SAVE };
  const obj = raw as Record<string, unknown>;
  return {
    highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
    bestMission: Number.isFinite(obj.bestMission) ? Math.max(0, Number(obj.bestMission)) : 0,
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (!storage) {
    return readLocalFallback();
  }
  try {
    const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500));
    const result = await Promise.race([storage.get<unknown>(STORAGE_KEY, null), timeout]);
    if (!result) return { ...DEFAULT_SAVE };
    return sanitizeSave(result);
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function persistSaveData(data: SaveData): void {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    void storage.set(STORAGE_KEY, clean).catch(() => {});
  } else {
    writeLocalFallback(clean);
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [STORAGE_KEY]: sanitizeSave(getSnapshot()) }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
