import type { SaveData } from './types';
import { RECIPES } from './recipes';

const STORAGE_KEY = 'yield_mastery_lab_save_v1';
const memoryFallback = new Map<string, unknown>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  grants: 0,
  unlockedRecipes: ['aspirin_warmup'],
  upgrades: {
    autoValve: 0,
    condenser: 0,
    microFilter: 0,
  },
  bestYields: {},
  completedRecipes: [],
  muted: false,
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Record<string, unknown>;
  const rawUp = (obj.upgrades && typeof obj.upgrades === 'object'
    ? obj.upgrades
    : {}) as Record<string, unknown>;
  const validIds = new Set(RECIPES.map((r) => r.id));
  const unlocked = Array.isArray(obj.unlockedRecipes)
    ? obj.unlockedRecipes.filter((id): id is string => typeof id === 'string' && validIds.has(id))
    : ['aspirin_warmup'];
  if (!unlocked.includes('aspirin_warmup')) {
    unlocked.unshift('aspirin_warmup');
  }
  const completed = Array.isArray(obj.completedRecipes)
    ? obj.completedRecipes.filter((id): id is string => typeof id === 'string' && validIds.has(id))
    : [];
  const bestYields: Record<string, number> = {};
  if (obj.bestYields && typeof obj.bestYields === 'object') {
    for (const [k, v] of Object.entries(obj.bestYields as Record<string, unknown>)) {
      if (validIds.has(k) && typeof v === 'number' && Number.isFinite(v)) {
        bestYields[k] = Math.max(0, Math.min(100, v));
      }
    }
  }
  return {
    schemaVersion: 1,
    grants: typeof obj.grants === 'number' && Number.isFinite(obj.grants) ? Math.max(0, Math.floor(obj.grants)) : 0,
    unlockedRecipes: unlocked,
    upgrades: {
      autoValve: typeof rawUp.autoValve === 'number' && Number.isFinite(rawUp.autoValve) ? Math.max(0, Math.min(3, Math.floor(rawUp.autoValve))) : 0,
      condenser: typeof rawUp.condenser === 'number' && Number.isFinite(rawUp.condenser) ? Math.max(0, Math.min(2, Math.floor(rawUp.condenser))) : 0,
      microFilter: typeof rawUp.microFilter === 'number' && Number.isFinite(rawUp.microFilter) ? Math.max(0, Math.min(2, Math.floor(rawUp.microFilter))) : 0,
    },
    bestYields,
    completedRecipes: completed,
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      const race = await Promise.race<unknown>([
        storage.get(STORAGE_KEY, null),
        new Promise((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return sanitizeSave(race);
    }
  } catch {
    // Fallback below
  }

  try {
    const rawStr = window.localStorage.getItem(STORAGE_KEY);
    if (rawStr) {
      return sanitizeSave(JSON.parse(rawStr));
    }
  } catch {
    const mem = memoryFallback.get(STORAGE_KEY);
    if (mem) return sanitizeSave(mem);
  }
  return structuredClone(DEFAULT_SAVE);
}

export function persistSaveData(data: SaveData): void {
  const clean = sanitizeSave(data);
  memoryFallback.set(STORAGE_KEY, clean);
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      void storage.set(STORAGE_KEY, clean);
      return;
    }
  } catch {
    // Fallback below
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // In-memory only
  }
}

export function registerAutoSave(getter: () => SaveData): () => void {
  try {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [STORAGE_KEY]: sanitizeSave(getter()) }),
        { intervalMs: 10000 }
      );
    }
  } catch {
    // Ignore
  }
  return () => {};
}
