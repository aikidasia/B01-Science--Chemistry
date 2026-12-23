import type { SaveData } from './types';

const STORAGE_KEY = 'thermal_pack_lab_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  score: 0,
  completedOrders: {},
  activeOrderId: 'order_01',
  muted: false,
};

const memoryFallback = new Map<string, string>();

function readLocalFallback(): unknown {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const mem = memoryFallback.get(STORAGE_KEY);
    return mem ? JSON.parse(mem) : null;
  }
}

function writeLocalFallback(value: SaveData): void {
  const serialized = JSON.stringify(value);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    memoryFallback.set(STORAGE_KEY, serialized);
  }
}

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Partial<SaveData>;
  return {
    schemaVersion: 1,
    score: Number.isFinite(obj.score) ? Number(obj.score) : 0,
    completedOrders:
      obj.completedOrders && typeof obj.completedOrders === 'object'
        ? { ...obj.completedOrders }
        : {},
    activeOrderId:
      typeof obj.activeOrderId === 'string' && obj.activeOrderId.startsWith('order_')
        ? obj.activeOrderId
        : 'order_01',
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      const result = await Promise.race([
        storage.get<unknown>(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return sanitizeSave(result);
    }
    return sanitizeSave(readLocalFallback());
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      void storage.set(STORAGE_KEY, data);
    } else {
      writeLocalFallback(data);
    }
  } catch {
    // Non-fatal in sandboxed contexts
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        [STORAGE_KEY]: getSnapshot(),
      }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
