import { SaveRecord } from './types';

const STORAGE_KEY = 'river_watershed_rescue_v1';
const memStore = new Map<string, string>();

const DEFAULT_SAVE: SaveRecord = {
  bestScore: 0,
  deltaUnlockedEver: false,
  muted: false,
};

function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memStore.get(key) ?? null;
  }
}

function safeLocalSet(key: string, value: string): void {
  memStore.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sandboxed iframe fallback uses memStore
  }
}

export async function loadSaveRecord(): Promise<SaveRecord> {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      const raw = await Promise.race([
        storage.get<Partial<SaveRecord> | null>(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 300)),
      ]);
      if (raw && typeof raw === 'object') {
        return {
          bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
          deltaUnlockedEver: Boolean(raw.deltaUnlockedEver),
          muted: Boolean(raw.muted),
        };
      }
      return { ...DEFAULT_SAVE };
    }
    const localRaw = safeLocalGet(STORAGE_KEY);
    if (localRaw) {
      const parsed = JSON.parse(localRaw) as Partial<SaveRecord>;
      return {
        bestScore: Number.isFinite(parsed.bestScore) ? Number(parsed.bestScore) : 0,
        deltaUnlockedEver: Boolean(parsed.deltaUnlockedEver),
        muted: Boolean(parsed.muted),
      };
    }
  } catch {
    // Ignore malformed storage
  }
  return { ...DEFAULT_SAVE };
}

export function persistSaveRecord(record: SaveRecord): void {
  const clean: SaveRecord = {
    bestScore: Math.max(0, Math.round(record.bestScore || 0)),
    deltaUnlockedEver: Boolean(record.deltaUnlockedEver),
    muted: Boolean(record.muted),
  };
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(STORAGE_KEY, clean).catch(() => {});
  } else {
    safeLocalSet(STORAGE_KEY, JSON.stringify(clean));
  }
}
