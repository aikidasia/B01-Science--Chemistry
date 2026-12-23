import { EfficiencyGrade, MissionRecord, SaveData } from './types';

const SAVE_KEY = 'orbital_stoichiometry_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  records: {},
  lastMissionIndex: 0,
  muted: false,
};

const memoryFallback = new Map<string, unknown>();

function cloneDefault(): SaveData {
  return {
    schemaVersion: DEFAULT_SAVE.schemaVersion,
    records: {},
    lastMissionIndex: 0,
    muted: false,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    const storage = window.pillowfort?.storage;
    let raw: unknown = null;
    if (storage?.get) {
      raw = await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      try {
        const ls = window.localStorage.getItem(SAVE_KEY);
        raw = ls ? JSON.parse(ls) : memoryFallback.get(SAVE_KEY) ?? null;
      } catch {
        raw = memoryFallback.get(SAVE_KEY) ?? null;
      }
    }

    if (!raw || typeof raw !== 'object') return cloneDefault();
    const obj = raw as Partial<SaveData>;
    const records: Record<number, MissionRecord> = {};
    if (obj.records && typeof obj.records === 'object') {
      for (const [k, v] of Object.entries(obj.records)) {
        const id = Number(k);
        if (Number.isFinite(id) && v && typeof v === 'object') {
          const rec = v as Partial<MissionRecord>;
          records[id] = {
            completed: Boolean(rec.completed),
            bestScore: Number.isFinite(rec.bestScore) ? Number(rec.bestScore) : 0,
            bestGrade: (rec.bestGrade as EfficiencyGrade | '') || '',
          };
        }
      }
    }

    return {
      schemaVersion: 1,
      records,
      lastMissionIndex: Number.isFinite(obj.lastMissionIndex)
        ? Math.max(0, Math.min(2, Number(obj.lastMissionIndex)))
        : 0,
      muted: Boolean(obj.muted),
    };
  } catch {
    return cloneDefault();
  }
}

export async function persistSaveData(data: SaveData): Promise<void> {
  memoryFallback.set(SAVE_KEY, data);
  try {
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      await storage.set(SAVE_KEY, data);
    } else {
      try {
        window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      } catch {
        // sandboxed iframe without localStorage
      }
    }
  } catch {
    // non-fatal
  }
}

export function registerAutoSave(getData: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [SAVE_KEY]: getData() }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
