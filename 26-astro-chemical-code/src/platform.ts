import type { SaveData } from './types';

const SAVE_KEY = 'astro_chem_code_save_v1';
const HIGH_SCORE_KEY = 'high_score';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  totalPodsCracked: 0,
};

const memStore = new Map<string, unknown>();

function safeLocalGet(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return memStore.get(key) ?? null;
  }
}

function safeLocalSet(key: string, val: unknown): void {
  memStore.set(key, val);
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Sandboxed iframe fallback uses memStore only
  }
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      const [raw, hs] = await Promise.race([
        Promise.all([
          storage.get<Partial<SaveData> | null>(SAVE_KEY, null),
          storage.get<number>(HIGH_SCORE_KEY, 0),
        ]),
        new Promise<[null, number]>((resolve) =>
          setTimeout(() => resolve([null, 0]), 800)
        ),
      ]);
      const merged: SaveData = {
        ...DEFAULT_SAVE,
        ...(raw && typeof raw === 'object' ? raw : {}),
      };
      const bestHs = Math.max(
        Number.isFinite(merged.highScore) ? merged.highScore : 0,
        Number.isFinite(hs) ? hs : 0
      );
      return {
        schemaVersion: 1,
        highScore: bestHs,
        bestStreak: Number.isFinite(merged.bestStreak) ? merged.bestStreak : 0,
        totalPodsCracked: Number.isFinite(merged.totalPodsCracked)
          ? merged.totalPodsCracked
          : 0,
      };
    }
  } catch {
    // Fallback below
  }
  const local = safeLocalGet(SAVE_KEY) as Partial<SaveData> | null;
  return {
    ...DEFAULT_SAVE,
    ...(local && typeof local === 'object' ? local : {}),
  };
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await Promise.all([
        storage.set(SAVE_KEY, data),
        storage.set(HIGH_SCORE_KEY, data.highScore),
      ]);
      return;
    } catch {
      // Fallback below
    }
  }
  safeLocalSet(SAVE_KEY, data);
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
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
