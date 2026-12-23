import { SaveData } from './types';

const STORAGE_KEY = 'thermal_particle_bounce_save_v1';
const memoryStore = new Map<string, string>();

const DEFAULT_SAVE: SaveData = {
  highestChamber: 0,
  bestScore: 0,
  muted: false,
};

function readLocalFallback(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

function writeLocalFallback(key: string, val: string): void {
  memoryStore.set(key, val);
  try {
    window.localStorage.setItem(key, val);
  } catch {
    // Sandboxed iframe without localStorage access; memoryStore holds session state.
  }
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    let raw: string | null = null;
    if (window.pillowfort?.storage?.getItem) {
      raw = await Promise.race([
        window.pillowfort.storage.getItem(STORAGE_KEY),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
      ]);
    } else {
      raw = readLocalFallback(STORAGE_KEY);
    }
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      highestChamber: typeof parsed.highestChamber === 'number' ? parsed.highestChamber : 0,
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const serialized = JSON.stringify(data);
  try {
    if (window.pillowfort?.storage?.setItem) {
      await window.pillowfort.storage.setItem(STORAGE_KEY, serialized);
    } else {
      writeLocalFallback(STORAGE_KEY, serialized);
    }
  } catch {
    writeLocalFallback(STORAGE_KEY, serialized);
  }
}
