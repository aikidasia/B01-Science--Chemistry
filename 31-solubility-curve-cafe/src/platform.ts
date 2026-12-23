import { SaveData } from './types';

const SAVE_KEY = 'solubility_cafe_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScore: 0,
  shift: 1,
  coins: 0,
  upgrades: {
    autoStirrer: false,
    precisionBurner: false,
    secondStation: false,
    polishCloth: false,
  },
  muted: false,
};

const memStore = new Map<string, string>();

function localFallbackGet(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const raw = memStore.get(key);
    return raw ? JSON.parse(raw) : null;
  }
}

function localFallbackSet(key: string, val: unknown): void {
  const s = JSON.stringify(val);
  memStore.set(key, s);
  try {
    window.localStorage.setItem(key, s);
  } catch {
    // Sandboxed iframe — keep in-memory fallback silently
  }
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  let raw: unknown = null;
  try {
    if (storage?.get) {
      raw = await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      raw = localFallbackGet(SAVE_KEY);
    }
  } catch {
    raw = null;
  }

  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Partial<SaveData>;
  const u = (obj.upgrades && typeof obj.upgrades === 'object') ? obj.upgrades : {};
  return {
    schemaVersion: 1,
    bestScore: Number.isFinite(obj.bestScore) ? Number(obj.bestScore) : 0,
    shift: Number.isFinite(obj.shift) && Number(obj.shift) >= 1 ? Number(obj.shift) : 1,
    coins: Number.isFinite(obj.coins) && Number(obj.coins) >= 0 ? Number(obj.coins) : 0,
    upgrades: {
      autoStirrer: Boolean((u as any).autoStirrer),
      precisionBurner: Boolean((u as any).precisionBurner),
      secondStation: Boolean((u as any).secondStation),
      polishCloth: Boolean((u as any).polishCloth),
    },
    muted: Boolean(obj.muted),
  };
}

export function persistSaveData(data: SaveData): void {
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    storage.set(SAVE_KEY, data).catch(() => {});
  } else {
    localFallbackSet(SAVE_KEY, data);
  }
}

export function registerAutoSave(getter: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [SAVE_KEY]: getter() }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}

export function hapticTap(ms = 12): void {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Ignore unsupported platforms
  }
}
