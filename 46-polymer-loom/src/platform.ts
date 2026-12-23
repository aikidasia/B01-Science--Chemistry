import type { SaveData } from './types';

const SAVE_KEY = 'polymer_loom_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  starsByContract: {},
  currentContractId: 'cling_film',
  muted: false,
};

const memoryFallback = new Map<string, unknown>();

function cloneDefault(): SaveData {
  return {
    schemaVersion: DEFAULT_SAVE.schemaVersion,
    starsByContract: {},
    currentContractId: DEFAULT_SAVE.currentContractId,
    muted: DEFAULT_SAVE.muted,
  };
}

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return cloneDefault();
  }
  const obj = raw as Record<string, unknown>;
  const starsRaw = obj.starsByContract;
  const starsByContract: Record<string, number> = {};
  if (starsRaw && typeof starsRaw === 'object') {
    for (const [k, v] of Object.entries(starsRaw as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        starsByContract[k] = Math.max(0, Math.min(3, Math.round(v)));
      }
    }
  }
  return {
    schemaVersion: 1,
    starsByContract,
    currentContractId:
      typeof obj.currentContractId === 'string' && obj.currentContractId.length > 0
        ? obj.currentContractId
        : DEFAULT_SAVE.currentContractId,
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage?.get) {
    try {
      const raw = await Promise.race([
        pfStorage.get(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
      ]);
      return hydrateSave(raw);
    } catch {
      return cloneDefault();
    }
  }

  try {
    const rawStr = window.localStorage.getItem(SAVE_KEY);
    if (rawStr) {
      return hydrateSave(JSON.parse(rawStr));
    }
  } catch {
    const mem = memoryFallback.get(SAVE_KEY);
    if (mem) return hydrateSave(mem);
  }
  return cloneDefault();
}

export function saveGameData(data: SaveData): void {
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage?.set) {
    pfStorage.set(SAVE_KEY, data).catch(() => {});
    return;
  }
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    memoryFallback.set(SAVE_KEY, data);
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage?.onAutoSave) {
    return pfStorage.onAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), {
      intervalMs: 12000,
    });
  }
  return () => {};
}

export function getTotalStars(data: SaveData): number {
  let sum = 0;
  for (const val of Object.values(data.starsByContract)) {
    if (Number.isFinite(val)) sum += val;
  }
  return sum;
}
