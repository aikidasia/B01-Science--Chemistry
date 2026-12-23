import type { SaveData } from './types';

const STORAGE_KEY = 'core_balance_protocol_save_v1';
const memoryFallback = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  bestScore: 0,
  highestShift: 1,
  totalEquations: 0,
  totalLeaksSealed: 0,
};

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(fallback);
      }
    }, ms);
    promise
      .then((val) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(val);
        }
      })
      .catch(() => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(fallback);
        }
      });
  });
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    let raw: string | null = null;
    if (window.pillowfort?.storage?.get) {
      raw = await withTimeout(window.pillowfort.storage.get(STORAGE_KEY), 600, null);
    } else {
      try {
        raw = window.localStorage.getItem(STORAGE_KEY);
      } catch {
        raw = memoryFallback.get(STORAGE_KEY) ?? null;
      }
    }
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      highestShift: typeof parsed.highestShift === 'number' ? parsed.highestShift : 1,
      totalEquations: typeof parsed.totalEquations === 'number' ? parsed.totalEquations : 0,
      totalLeaksSealed: typeof parsed.totalLeaksSealed === 'number' ? parsed.totalLeaksSealed : 0,
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const serialized = JSON.stringify(data);
  memoryFallback.set(STORAGE_KEY, serialized);
  try {
    if (window.pillowfort?.storage?.set) {
      await withTimeout(window.pillowfort.storage.set(STORAGE_KEY, serialized), 600, undefined);
    } else {
      try {
        window.localStorage.setItem(STORAGE_KEY, serialized);
      } catch {
        // Sandboxed iframe without localStorage access; memoryFallback already updated.
      }
    }
  } catch {
    // Non-fatal persistence error.
  }
}

export function triggerHaptic(ms = 15): void {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Ignore on unsupported browsers.
  }
}
