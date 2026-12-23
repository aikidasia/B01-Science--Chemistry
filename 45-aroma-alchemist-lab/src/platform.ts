import { SaveData } from './types';

const STORAGE_KEY = 'aroma_alchemist_save_v1';
const memoryFallback = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  coins: 30,
  reputation: 0,
  ordersCompleted: 0,
  upgrades: {
    beakerCount: 1,
    stirrerLevel: 0,
    infuserLevel: 0,
  },
  muted: false,
};

function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryFallback.get(key) ?? null;
  }
}

function safeLocalSet(key: string, val: string): void {
  try {
    window.localStorage.setItem(key, val);
  } catch {
    memoryFallback.set(key, val);
  }
}

export function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Partial<SaveData>;
  const upg = (obj.upgrades && typeof obj.upgrades === 'object') ? obj.upgrades : DEFAULT_SAVE.upgrades;
  return {
    schemaVersion: 1,
    coins: Number.isFinite(obj.coins) ? Math.max(0, Math.floor(obj.coins!)) : DEFAULT_SAVE.coins,
    reputation: Number.isFinite(obj.reputation) ? Math.max(0, Math.floor(obj.reputation!)) : DEFAULT_SAVE.reputation,
    ordersCompleted: Number.isFinite(obj.ordersCompleted) ? Math.max(0, Math.floor(obj.ordersCompleted!)) : DEFAULT_SAVE.ordersCompleted,
    upgrades: {
      beakerCount: Number.isFinite(upg.beakerCount) ? Math.min(3, Math.max(1, Math.floor(upg.beakerCount!))) : 1,
      stirrerLevel: Number.isFinite(upg.stirrerLevel) ? Math.min(2, Math.max(0, Math.floor(upg.stirrerLevel!))) : 0,
      infuserLevel: Number.isFinite(upg.infuserLevel) ? Math.min(2, Math.max(0, Math.floor(upg.infuserLevel!))) : 0,
    },
    muted: typeof obj.muted === 'boolean' ? obj.muted : false,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const race = Promise.race([
        storage.get<unknown>(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 900)),
      ]);
      const raw = await race;
      return sanitizeSave(raw);
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  const str = safeLocalGet(STORAGE_KEY);
  if (!str) return structuredClone(DEFAULT_SAVE);
  try {
    return sanitizeSave(JSON.parse(str));
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function persistSaveData(data: SaveData): void {
  const storage = window.pillowfort?.storage;
  if (storage) {
    void storage.set(STORAGE_KEY, data).catch(() => {});
    return;
  }
  safeLocalSet(STORAGE_KEY, JSON.stringify(data));
}

export function registerAutoSave(provider: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(() => ({ [STORAGE_KEY]: provider() }), { intervalMs: 12000 });
  }
  return () => {};
}
