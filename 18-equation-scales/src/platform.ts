import { SaveData } from './types';

const SAVE_KEY = 'equation_scales_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  reactionsCompleted: 0,
  unlockedPins: [],
  muted: false,
};

const memoryStore = new Map<string, unknown>();

function cloneDefault(): SaveData {
  return {
    ...DEFAULT_SAVE,
    unlockedPins: [...DEFAULT_SAVE.unlockedPins],
  };
}

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return cloneDefault();
  }
  const obj = raw as Record<string, unknown>;
  return {
    schemaVersion: 1,
    highScore:
      typeof obj.highScore === 'number' && Number.isFinite(obj.highScore)
        ? Math.max(0, Math.floor(obj.highScore))
        : 0,
    bestStreak:
      typeof obj.bestStreak === 'number' && Number.isFinite(obj.bestStreak)
        ? Math.max(0, Math.floor(obj.bestStreak))
        : 0,
    reactionsCompleted:
      typeof obj.reactionsCompleted === 'number' && Number.isFinite(obj.reactionsCompleted)
        ? Math.max(0, Math.floor(obj.reactionsCompleted))
        : 0,
    unlockedPins: Array.isArray(obj.unlockedPins)
      ? obj.unlockedPins.filter((p): p is string => typeof p === 'string')
      : [],
    muted: typeof obj.muted === 'boolean' ? obj.muted : false,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const result = await Promise.race([
        storage.get<unknown>(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return hydrateSave(result);
    } catch {
      return cloneDefault();
    }
  }

  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (raw) {
      return hydrateSave(JSON.parse(raw));
    }
  } catch {
    const mem = memoryStore.get(SAVE_KEY);
    if (mem) return hydrateSave(mem);
  }
  return cloneDefault();
}

export async function saveGameData(data: SaveData): Promise<void> {
  const sanitized = hydrateSave(data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(SAVE_KEY, sanitized);
      return;
    } catch {
      // fall through to memory
    }
  }
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(sanitized));
  } catch {
    memoryStore.set(SAVE_KEY, sanitized);
  }
}

export function registerAutoSave(provider: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        [SAVE_KEY]: hydrateSave(provider()),
      }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}
