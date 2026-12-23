import { SaveData, TrophyTier } from './types';
import { trophyRankValue } from './chemistry';

const STORAGE_KEY = 'qss_lifetime_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestAccuracy: 0,
  bestTrophy: 'PARTICIPANT',
  muted: false,
};

const memoryFallback = new Map<string, unknown>();

let cachedSave: SaveData = { ...DEFAULT_SAVE };

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  const obj = raw as Record<string, unknown>;
  const validTrophies: TrophyTier[] = ['GOLD', 'SILVER', 'BRONZE', 'PARTICIPANT'];
  const trophy = validTrophies.includes(obj.bestTrophy as TrophyTier)
    ? (obj.bestTrophy as TrophyTier)
    : DEFAULT_SAVE.bestTrophy;

  return {
    schemaVersion: 1,
    highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
    bestAccuracy: Number.isFinite(obj.bestAccuracy)
      ? Math.min(100, Math.max(0, Number(obj.bestAccuracy)))
      : 0,
    bestTrophy: trophy,
    muted: Boolean(obj.muted),
  };
}

export function getCachedSave(): SaveData {
  return cachedSave;
}

export async function hydrateSave(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const raw = await Promise.race([
        storage.get(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 800)),
      ]);
      cachedSave = sanitizeSave(raw);
      return cachedSave;
    } catch {
      return cachedSave;
    }
  }

  try {
    const rawStr = window.localStorage.getItem(STORAGE_KEY);
    if (rawStr) {
      cachedSave = sanitizeSave(JSON.parse(rawStr));
    }
  } catch {
    const mem = memoryFallback.get(STORAGE_KEY);
    if (mem) cachedSave = sanitizeSave(mem);
  }
  return cachedSave;
}

export async function persistSave(update: Partial<SaveData>): Promise<SaveData> {
  const next: SaveData = {
    ...cachedSave,
    ...update,
    highScore: Math.max(cachedSave.highScore, update.highScore ?? 0),
    bestAccuracy: Math.max(cachedSave.bestAccuracy, update.bestAccuracy ?? 0),
    bestTrophy:
      update.bestTrophy && trophyRankValue(update.bestTrophy) > trophyRankValue(cachedSave.bestTrophy)
        ? update.bestTrophy
        : cachedSave.bestTrophy,
  };
  cachedSave = next;

  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(STORAGE_KEY, next);
    } catch {
      // Ignore transient storage errors
    }
    return next;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    memoryFallback.set(STORAGE_KEY, next);
  }
  return next;
}

export function hidePlatformGamepad(): void {
  try {
    window.pillowfort?.gamepad?.hide?.();
  } catch {
    // No-op outside platform
  }
}
