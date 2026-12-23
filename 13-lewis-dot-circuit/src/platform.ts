const memoryFallback = new Map<string, string>();

export interface SavedProgress {
  bestScore: number;
  bestCleared: number;
  muted: boolean;
}

const STORAGE_KEY = 'lewis_dot_circuit_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  bestScore: 0,
  bestCleared: 0,
  muted: false,
};

function readLocalFallback(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryFallback.get(key) ?? null;
  }
}

function writeLocalFallback(key: string, value: string): void {
  memoryFallback.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sandboxed iframe without localStorage access; memoryFallback retains state.
  }
}

export async function loadProgress(): Promise<SavedProgress> {
  try {
    const pfStorage = window.pillowfort?.storage;
    let raw: string | null = null;
    if (pfStorage?.get) {
      raw = await Promise.race([
        pfStorage.get(STORAGE_KEY),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      raw = readLocalFallback(STORAGE_KEY);
    }
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestCleared: typeof parsed.bestCleared === 'number' ? parsed.bestCleared : 0,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export async function saveProgress(progress: SavedProgress): Promise<void> {
  const serialized = JSON.stringify(progress);
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.set) {
      await pfStorage.set(STORAGE_KEY, serialized);
    } else {
      writeLocalFallback(STORAGE_KEY, serialized);
    }
  } catch {
    writeLocalFallback(STORAGE_KEY, serialized);
  }
}

export function vibrate(ms: number): void {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Ignore unsupported devices
  }
}
