import { SaveData } from './types';

const STORAGE_KEY = 'molecular_switchyard_save_v1';
const memoryFallback = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScore: 0,
  shiftsCompleted: 0,
  bestCombo: 0,
  muted: false,
};

function safeLocalGet(key: string): unknown {
  try {
    const raw = window.localStorage?.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // Sandboxed iframe — fall back to in-memory map
  }
  const mem = memoryFallback.get(key);
  if (mem) {
    try {
      return JSON.parse(mem);
    } catch {
      return null;
    }
  }
  return null;
}

function safeLocalSet(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  memoryFallback.set(key, serialized);
  try {
    window.localStorage?.setItem(key, serialized);
  } catch {
    // Ignore SecurityError in sandboxed iframes
  }
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    const storage = window.pillowfort?.storage;
    let raw: unknown = null;
    if (storage?.get) {
      raw = await Promise.race([
        storage.get(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      raw = safeLocalGet(STORAGE_KEY);
    }
    if (!raw || typeof raw !== 'object') {
      return { ...DEFAULT_SAVE };
    }
    const obj = raw as Partial<SaveData>;
    return {
      schemaVersion: 1,
      bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Number(obj.bestScore)) : 0,
      shiftsCompleted: Number.isFinite(obj.shiftsCompleted)
        ? Math.max(0, Number(obj.shiftsCompleted))
        : 0,
      bestCombo: Number.isFinite(obj.bestCombo) ? Math.max(0, Number(obj.bestCombo)) : 0,
      muted: Boolean(obj.muted),
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean: SaveData = {
    schemaVersion: 1,
    bestScore: Number.isFinite(data.bestScore) ? Math.max(0, Math.floor(data.bestScore)) : 0,
    shiftsCompleted: Number.isFinite(data.shiftsCompleted)
      ? Math.max(0, Math.floor(data.shiftsCompleted))
      : 0,
    bestCombo: Number.isFinite(data.bestCombo) ? Math.max(0, Math.floor(data.bestCombo)) : 0,
    muted: Boolean(data.muted),
  };
  try {
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      await storage.set(STORAGE_KEY, clean);
    } else {
      safeLocalSet(STORAGE_KEY, clean);
    }
  } catch {
    safeLocalSet(STORAGE_KEY, clean);
  }
}

export function registerAutoSave(getData: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        [STORAGE_KEY]: getData(),
      }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}

export function vibratePulse(ms: number): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore unsupported devices
  }
}
