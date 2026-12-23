const STORAGE_KEY = 'quantum_hotel_concierge_save_v1';
const memoryStore = new Map<string, string>();

export interface SavedProgress {
  bestScore: number;
  highestShift: number;
}

const DEFAULT_SAVE: SavedProgress = {
  bestScore: 0,
  highestShift: 0,
};

function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

function safeLocalSet(key: string, value: string): void {
  memoryStore.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore sandboxed iframe SecurityError
  }
}

export async function loadProgress(): Promise<SavedProgress> {
  try {
    const pfStorage = window.pillowfort?.storage;
    let raw: string | null = null;
    if (pfStorage?.getItem) {
      const result = pfStorage.getItem(STORAGE_KEY);
      raw = await Promise.race([
        Promise.resolve(result),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 300)),
      ]);
    } else {
      raw = safeLocalGet(STORAGE_KEY);
    }
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      highestShift: typeof parsed.highestShift === 'number' ? parsed.highestShift : 0,
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function saveProgress(progress: SavedProgress): void {
  const payload = JSON.stringify(progress);
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.setItem) {
      void Promise.resolve(pfStorage.setItem(STORAGE_KEY, payload)).catch(() => {});
      return;
    }
  } catch {
    // Fall through to local fallback
  }
  safeLocalSet(STORAGE_KEY, payload);
}
