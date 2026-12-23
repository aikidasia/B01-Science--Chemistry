import { SaveData } from './types';

const SAVE_KEY = 'ph_rainbow_rescue_save_v1';
const memoryFallback = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completedRegions: [],
  badges: [],
  hasDroppers: false,
  hasDigitalMeter: false,
  score: 0,
  currentRegionIndex: 0,
  muted: false,
};

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, completedRegions: [], badges: [] };
  }
  const obj = raw as Partial<SaveData>;
  const completedRegions = Array.isArray(obj.completedRegions)
    ? obj.completedRegions.filter((s): s is string => typeof s === 'string')
    : [];
  const badges = Array.isArray(obj.badges)
    ? obj.badges.filter((s): s is string => typeof s === 'string')
    : [];
  return {
    schemaVersion: 1,
    completedRegions,
    badges,
    hasDroppers: Boolean(obj.hasDroppers || completedRegions.includes('backyard_creek')),
    hasDigitalMeter: Boolean(obj.hasDigitalMeter || completedRegions.includes('lilypad_marsh')),
    score: Number.isFinite(obj.score) ? Number(obj.score) : 0,
    currentRegionIndex: Number.isFinite(obj.currentRegionIndex)
      ? Math.max(0, Math.min(3, Math.floor(Number(obj.currentRegionIndex))))
      : 0,
    muted: Boolean(obj.muted),
  };
}

export async function loadSave(): Promise<SaveData> {
  const pf = window.pillowfort?.storage;
  if (pf) {
    try {
      const result = await Promise.race([
        pf.get<SaveData>(SAVE_KEY, undefined),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return hydrateSave(result);
    } catch {
      return hydrateSave(null);
    }
  }
  try {
    const raw = window.localStorage.getItem(SAVE_KEY) ?? memoryFallback.get(SAVE_KEY);
    return hydrateSave(raw ? JSON.parse(raw) : null);
  } catch {
    const raw = memoryFallback.get(SAVE_KEY);
    return hydrateSave(raw ? JSON.parse(raw) : null);
  }
}

export async function persistSave(save: SaveData): Promise<void> {
  const pf = window.pillowfort?.storage;
  if (pf) {
    try {
      await pf.set(SAVE_KEY, save);
      return;
    } catch {
      // Fall through to memory fallback
    }
  }
  const serialized = JSON.stringify(save);
  memoryFallback.set(SAVE_KEY, serialized);
  try {
    window.localStorage.setItem(SAVE_KEY, serialized);
  } catch {
    // Sandboxed iframe; memoryFallback already updated
  }
}

export function registerAutoSave(getSave: () => SaveData): () => void {
  const pf = window.pillowfort?.storage;
  if (pf?.onAutoSave) {
    return pf.onAutoSave(() => ({ [SAVE_KEY]: getSave() }), { intervalMs: 12000 });
  }
  return () => {};
}
