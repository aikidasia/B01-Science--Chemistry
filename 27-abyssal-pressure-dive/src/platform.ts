import { SaveData, UpgradeLevels } from './types';

const SAVE_KEY = 'abyssal_pressure_dive_save_v1';
const HIGH_SCORE_KEY = 'high_score';

const memoryFallback = new Map<string, unknown>();

export const DEFAULT_UPGRADES: UpgradeLevels = {
  pump: 0,
  hull: 0,
  oxygen: 0,
  thruster: 0,
};

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  credits: 0,
  round: 1,
  upgrades: { ...DEFAULT_UPGRADES },
  muted: false,
};

function safeLocalGet<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw !== null) {
      return JSON.parse(raw) as T;
    }
  } catch {
    // Sandboxed iframe — fall back to memory map
  }
  return (memoryFallback.has(key) ? (memoryFallback.get(key) as T) : fallback);
}

function safeLocalSet(key: string, value: unknown): void {
  memoryFallback.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore SecurityError in sandboxed iframe
  }
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  let raw: Partial<SaveData> | null = null;
  let storedHigh = 0;

  try {
    if (storage) {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 600));
      raw = await Promise.race([storage.get<Partial<SaveData> | null>(SAVE_KEY, null), timeout]);
      const hi = await Promise.race([storage.get<number>(HIGH_SCORE_KEY, 0), timeout]);
      if (typeof hi === 'number' && Number.isFinite(hi)) storedHigh = hi;
    } else {
      raw = safeLocalGet<Partial<SaveData> | null>(SAVE_KEY, null);
      storedHigh = safeLocalGet<number>(HIGH_SCORE_KEY, 0);
    }
  } catch {
    raw = null;
  }

  const up = raw?.upgrades ?? DEFAULT_UPGRADES;
  const clampLvl = (v: unknown): number =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(5, Math.floor(v))) : 0;

  const highScore = Math.max(
    storedHigh,
    typeof raw?.highScore === 'number' && Number.isFinite(raw.highScore) ? raw.highScore : 0
  );

  return {
    schemaVersion: 1,
    highScore,
    credits: typeof raw?.credits === 'number' && Number.isFinite(raw.credits) ? Math.max(0, Math.floor(raw.credits)) : 0,
    round: typeof raw?.round === 'number' && Number.isFinite(raw.round) ? Math.max(1, Math.floor(raw.round)) : 1,
    upgrades: {
      pump: clampLvl(up.pump),
      hull: clampLvl(up.hull),
      oxygen: clampLvl(up.oxygen),
      thruster: clampLvl(up.thruster),
    },
    muted: Boolean(raw?.muted),
  };
}

export function saveProgress(data: SaveData): void {
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(SAVE_KEY, data).catch(() => {});
    storage.set(HIGH_SCORE_KEY, data.highScore).catch(() => {});
  } else {
    safeLocalSet(SAVE_KEY, data);
    safeLocalSet(HIGH_SCORE_KEY, data.highScore);
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => {
        const snap = getSnapshot();
        return {
          [SAVE_KEY]: snap,
          [HIGH_SCORE_KEY]: snap.highScore,
        };
      },
      { intervalMs: 10000 }
    );
  }
  return () => {};
}
