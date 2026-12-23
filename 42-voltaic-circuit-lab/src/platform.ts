import { METAL_ORDER, OUTPOST_LEVELS } from './data/chemistry';
import { MetalId, SaveData } from './types';

const SAVE_KEY = 'voltaic_circuit_lab_v1';
const memoryFallback = new Map<string, unknown>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedNotes: [],
  completedLevels: [],
  overclockUnlocked: false,
  muted: false,
  bestScore: 0,
  currentLevelIndex: 0,
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_SAVE,
      unlockedNotes: [],
      completedLevels: [],
    };
  }
  const obj = raw as Record<string, unknown>;
  const validMetals = new Set<string>(METAL_ORDER);
  const unlockedNotes = Array.isArray(obj.unlockedNotes)
    ? (obj.unlockedNotes.filter((m): m is MetalId => typeof m === 'string' && validMetals.has(m)))
    : [];
  const completedLevels = Array.isArray(obj.completedLevels)
    ? obj.completedLevels.filter(
        (id): id is number =>
          typeof id === 'number' && Number.isFinite(id) && id >= 1 && id <= OUTPOST_LEVELS.length,
      )
    : [];
  const currentLevelIndex =
    typeof obj.currentLevelIndex === 'number' && Number.isFinite(obj.currentLevelIndex)
      ? Math.max(0, Math.min(OUTPOST_LEVELS.length - 1, Math.floor(obj.currentLevelIndex)))
      : 0;
  const bestScore =
    typeof obj.bestScore === 'number' && Number.isFinite(obj.bestScore) && obj.bestScore >= 0
      ? Math.floor(obj.bestScore)
      : 0;
  const overclockUnlocked =
    Boolean(obj.overclockUnlocked) || unlockedNotes.length >= METAL_ORDER.length;

  return {
    schemaVersion: 1,
    unlockedNotes: Array.from(new Set(unlockedNotes)),
    completedLevels: Array.from(new Set(completedLevels)),
    overclockUnlocked,
    muted: Boolean(obj.muted),
    bestScore,
    currentLevelIndex,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const raw = await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
      ]);
      return sanitizeSave(raw);
    } catch {
      return sanitizeSave(null);
    }
  }

  try {
    const rawStr = window.localStorage.getItem(SAVE_KEY);
    if (rawStr) {
      return sanitizeSave(JSON.parse(rawStr));
    }
  } catch {
    // Sandboxed iframe without platform bridge: fall back to memory map.
  }

  return sanitizeSave(memoryFallback.get(SAVE_KEY) ?? null);
}

export async function writeSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(SAVE_KEY, clean);
      return;
    } catch {
      // ignore transient storage error
    }
  }

  memoryFallback.set(SAVE_KEY, clean);
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
  } catch {
    // ignore SecurityError in sandboxed iframes
  }
}

export function registerAutoSave(getData: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        [SAVE_KEY]: sanitizeSave(getData()),
      }),
      { intervalMs: 10000 },
    );
  }
  return () => {};
}
