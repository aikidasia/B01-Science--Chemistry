const memStore = new Map<string, string>();
const STORAGE_KEY = 'kinetics_lab_rush_save_v1';

export interface SaveData {
  bestScore: number;
  bestRound: number;
}

export async function loadSave(): Promise<SaveData> {
  const fallback: SaveData = { bestScore: 0, bestRound: 1 };
  try {
    if (window.pillowfort?.storage) {
      const stored = await Promise.race([
        window.pillowfort.storage.get<Partial<SaveData>>(STORAGE_KEY, fallback),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (!stored) return fallback;
      return {
        bestScore: typeof stored.bestScore === 'number' ? stored.bestScore : 0,
        bestRound: typeof stored.bestRound === 'number' ? stored.bestRound : 1,
      };
    }

    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      raw = memStore.get(STORAGE_KEY) ?? null;
    }
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestRound: typeof parsed.bestRound === 'number' ? parsed.bestRound : 1,
    };
  } catch {
    return fallback;
  }
}

export async function persistSave(data: SaveData): Promise<void> {
  const serialized = JSON.stringify(data);
  memStore.set(STORAGE_KEY, serialized);
  try {
    if (window.pillowfort?.storage) {
      await window.pillowfort.storage.set(STORAGE_KEY, data);
    } else {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    }
  } catch {
    // Ignore sandboxed localStorage SecurityError
  }
}
