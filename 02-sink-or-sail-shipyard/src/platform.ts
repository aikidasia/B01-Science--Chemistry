import { MedalTier, SaveData } from './types';

const SAVE_KEY = 'sink_or_sail_save_v1';
const memFallback = new Map<string, unknown>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  currentLevel: 1,
  unlockedLevel: 1,
  medals: {},
  muted: false,
};

function sanitizeMedals(raw: unknown): Record<number, MedalTier> {
  const out: Record<number, MedalTier> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const id = Number(k);
    if (Number.isInteger(id) && (v === 'bronze' || v === 'silver' || v === 'gold' || v === 'none')) {
      out[id] = v;
    }
  }
  return out;
}

export async function loadSaveData(maxLevel: number): Promise<SaveData> {
  let raw: unknown = null;
  try {
    if (window.pillowfort?.storage) {
      raw = await Promise.race([
        window.pillowfort.storage.get(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      const ls = window.localStorage.getItem(SAVE_KEY);
      raw = ls ? JSON.parse(ls) : memFallback.get(SAVE_KEY) ?? null;
    }
  } catch {
    raw = memFallback.get(SAVE_KEY) ?? null;
  }

  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, medals: {} };
  }
  const obj = raw as Record<string, unknown>;
  const currentLevel =
    typeof obj.currentLevel === 'number' && Number.isFinite(obj.currentLevel)
      ? Math.max(1, Math.min(maxLevel, Math.floor(obj.currentLevel)))
      : 1;
  const unlockedLevel =
    typeof obj.unlockedLevel === 'number' && Number.isFinite(obj.unlockedLevel)
      ? Math.max(1, Math.min(maxLevel, Math.floor(obj.unlockedLevel)))
      : 1;

  return {
    schemaVersion: 1,
    currentLevel,
    unlockedLevel,
    medals: sanitizeMedals(obj.medals),
    muted: Boolean(obj.muted),
  };
}

export function persistSaveData(data: SaveData): void {
  const copy: SaveData = {
    schemaVersion: 1,
    currentLevel: data.currentLevel,
    unlockedLevel: data.unlockedLevel,
    medals: { ...data.medals },
    muted: data.muted,
  };
  memFallback.set(SAVE_KEY, copy);
  try {
    if (window.pillowfort?.storage) {
      void window.pillowfort.storage.set(SAVE_KEY, copy);
    } else {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
    }
  } catch {
    // Sandboxed iframe without localStorage; in-memory fallback retained.
  }
}

export function registerAutoSave(getSave: () => SaveData): () => void {
  if (window.pillowfort?.storage?.onAutoSave) {
    return window.pillowfort.storage.onAutoSave(
      () => ({ [SAVE_KEY]: getSave() }),
      { intervalMs: 10000 }
    );
  }
  return () => {};
}
