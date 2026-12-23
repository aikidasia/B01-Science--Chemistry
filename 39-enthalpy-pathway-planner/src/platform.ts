import { SaveData } from './types';

const STORAGE_KEY = 'enthalpy_pathway_planner_v1';
const memoryFallback = new Map<string, string>();

const DEFAULT_SAVE: SaveData = {
  completedLevels: [],
  bestScores: {},
  muted: false,
};

function parseSave(raw: unknown): SaveData {
  if (!raw) return { ...DEFAULT_SAVE, completedLevels: [], bestScores: {} };
  try {
    const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (typeof obj !== 'object' || obj === null) {
      return { ...DEFAULT_SAVE, completedLevels: [], bestScores: {} };
    }
    const rec = obj as Record<string, unknown>;
    return {
      completedLevels: Array.isArray(rec.completedLevels)
        ? rec.completedLevels.filter((n): n is number => typeof n === 'number')
        : [],
      bestScores:
        typeof rec.bestScores === 'object' && rec.bestScores !== null
          ? (rec.bestScores as Record<number, number>)
          : {},
      muted: typeof rec.muted === 'boolean' ? rec.muted : false,
    };
  } catch {
    return { ...DEFAULT_SAVE, completedLevels: [], bestScores: {} };
  }
}

export async function loadSaveData(): Promise<SaveData> {
  if (window.pillowfort?.storage?.get) {
    try {
      const result = await Promise.race([
        window.pillowfort.storage.get(STORAGE_KEY),
        new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 500)),
      ]);
      if (result !== undefined) return parseSave(result);
    } catch {
      // Fall through to local fallback
    }
  }

  try {
    const local = window.localStorage?.getItem(STORAGE_KEY);
    if (local) return parseSave(local);
  } catch {
    // Sandboxed iframe SecurityError
  }

  const mem = memoryFallback.get(STORAGE_KEY);
  return parseSave(mem);
}

export function persistSaveData(data: SaveData): void {
  const serialized = JSON.stringify(data);
  memoryFallback.set(STORAGE_KEY, serialized);

  if (window.pillowfort?.storage?.set) {
    try {
      void window.pillowfort.storage.set(STORAGE_KEY, data);
      return;
    } catch {
      // Fall back below
    }
  }

  try {
    window.localStorage?.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore SecurityError in sandboxed iframe
  }
}
