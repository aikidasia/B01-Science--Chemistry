import { SaveState } from './types';

const SAVE_KEY = 'ion_matchmaker_save_v1';
const memoryFallback = new Map<string, unknown>();

export const DEFAULT_SAVE: SaveState = {
  schemaVersion: 1,
  gems: 0,
  highScore: 0,
  unlockedExhibits: [],
  synthesizedFormulas: [],
  muted: false,
};

function sanitizeSave(raw: unknown): SaveState {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, unlockedExhibits: [], synthesizedFormulas: [] };
  }
  const obj = raw as Record<string, unknown>;
  return {
    schemaVersion: 1,
    gems: typeof obj.gems === 'number' && Number.isFinite(obj.gems) && obj.gems >= 0 ? Math.floor(obj.gems) : 0,
    highScore:
      typeof obj.highScore === 'number' && Number.isFinite(obj.highScore) && obj.highScore >= 0
        ? Math.floor(obj.highScore)
        : 0,
    unlockedExhibits: Array.isArray(obj.unlockedExhibits)
      ? obj.unlockedExhibits.filter((v): v is string => typeof v === 'string')
      : [],
    synthesizedFormulas: Array.isArray(obj.synthesizedFormulas)
      ? obj.synthesizedFormulas.filter((v): v is string => typeof v === 'string')
      : [],
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveState(): Promise<SaveState> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const loaded = await Promise.race([
        storage.get<SaveState>(SAVE_KEY, null as unknown as SaveState),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return sanitizeSave(loaded);
    } catch {
      return sanitizeSave(null);
    }
  }

  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (raw) return sanitizeSave(JSON.parse(raw));
  } catch {
    if (memoryFallback.has(SAVE_KEY)) {
      return sanitizeSave(memoryFallback.get(SAVE_KEY));
    }
  }
  return sanitizeSave(null);
}

export async function persistSaveState(state: SaveState): Promise<void> {
  const clean = sanitizeSave(state);
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(SAVE_KEY, clean);
    } catch {
      // ignore storage quota or transient IPC failures
    }
    return;
  }

  memoryFallback.set(SAVE_KEY, clean);
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
  } catch {
    // sandboxed iframe without localStorage
  }
}

export function registerAutoSave(getState: () => SaveState): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        [SAVE_KEY]: sanitizeSave(getState()),
      }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}

export function vibrateLight(ms = 14): void {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // unsupported
  }
}
