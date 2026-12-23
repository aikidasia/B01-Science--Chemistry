import type { SaveData } from './types';

const STORAGE_KEY = 'isotope_time_lab_v1';
const memoryStore = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  solvedIds: [],
  score: 0,
  muted: false,
};

function readLocalFallback(key: string): SaveData | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as SaveData;
  } catch {
    // Sandboxed iframe: fall back to memoryStore
  }
  const mem = memoryStore.get(key);
  return mem ? (JSON.parse(mem) as SaveData) : null;
}

function writeLocalFallback(key: string, value: SaveData): void {
  const serialized = JSON.stringify(value);
  memoryStore.set(key, serialized);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    // Sandboxed iframe: memoryStore already updated
  }
}

export async function loadSaveData(): Promise<SaveData> {
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage) {
    try {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 600));
      const data = await Promise.race([pfStorage.get<SaveData>(STORAGE_KEY), timeout]);
      if (data && Array.isArray(data.solvedIds)) {
        return {
          solvedIds: data.solvedIds,
          score: typeof data.score === 'number' ? data.score : 0,
          muted: Boolean(data.muted),
        };
      }
    } catch {
      // Fall through to default
    }
    return { ...DEFAULT_SAVE };
  }
  const local = readLocalFallback(STORAGE_KEY);
  return local ? { ...DEFAULT_SAVE, ...local } : { ...DEFAULT_SAVE };
}

export function persistSaveData(data: SaveData): void {
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage) {
    pfStorage.set(STORAGE_KEY, data).catch(() => {});
    return;
  }
  writeLocalFallback(STORAGE_KEY, data);
}

export function hidePlatformGamepad(): void {
  try {
    window.pillowfort?.gamepad?.setControls(null);
  } catch {
    // Ignore when outside host
  }
}
