import { SaveData } from './types';

const STORAGE_KEY = 'molecular_courier_save_v1';
const memoryFallback = new Map<string, string>();

const DEFAULT_SAVE: SaveData = {
  starsByLevel: {},
  bestScore: 0,
  muted: false,
};

let cachedSave: SaveData = { ...DEFAULT_SAVE, starsByLevel: {} };

export function getSaveData(): SaveData {
  return cachedSave;
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      const data = await Promise.race([
        pfStorage.get<SaveData>(STORAGE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (data && typeof data === 'object') {
        cachedSave = {
          starsByLevel: { ...(data.starsByLevel || {}) },
          bestScore: Number(data.bestScore) || 0,
          muted: Boolean(data.muted),
        };
        return cachedSave;
      }
    } else {
      let raw: string | null = null;
      try {
        raw = window.localStorage.getItem(STORAGE_KEY);
      } catch {
        raw = memoryFallback.get(STORAGE_KEY) ?? null;
      }
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SaveData>;
        cachedSave = {
          starsByLevel: { ...(parsed.starsByLevel || {}) },
          bestScore: Number(parsed.bestScore) || 0,
          muted: Boolean(parsed.muted),
        };
      }
    }
  } catch {
    // Ignore storage errors and keep defaults
  }
  return cachedSave;
}

export async function persistSaveData(patch: Partial<SaveData>): Promise<void> {
  cachedSave = {
    ...cachedSave,
    ...patch,
    starsByLevel: {
      ...cachedSave.starsByLevel,
      ...(patch.starsByLevel || {}),
    },
  };
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      await pfStorage.set(STORAGE_KEY, cachedSave);
    } else {
      const serialized = JSON.stringify(cachedSave);
      try {
        window.localStorage.setItem(STORAGE_KEY, serialized);
      } catch {
        memoryFallback.set(STORAGE_KEY, serialized);
      }
    }
  } catch {
    // Ignore storage write errors
  }
}

export function setTouchGamepad(active: boolean): void {
  try {
    if (!window.pillowfort?.gamepad?.setControls) return;
    if (!active) {
      window.pillowfort.gamepad.setControls(null);
      return;
    }
    window.pillowfort.gamepad.setControls({
      dpad: 'arrows',
      a: { label: 'Jump', key: 'Space' },
      b: { label: 'Solvent', key: 'KeyF' },
      x: { label: 'Swap', key: 'KeyE' },
    });
  } catch {
    // Safe fallback if gamepad API unavailable
  }
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
  } catch {
    return false;
  }
}
