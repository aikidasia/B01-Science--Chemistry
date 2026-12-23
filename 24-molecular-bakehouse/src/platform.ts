export interface SaveRecord {
  bestProfit: number;
  bestAccuracy: number;
  shiftsCompleted: number;
}

const DEFAULT_SAVE: SaveRecord = {
  bestProfit: 0,
  bestAccuracy: 0,
  shiftsCompleted: 0,
};

const memFallback = new Map<string, string>();
const STORAGE_KEY = 'molecular_bakehouse_records_v1';

export async function loadRecords(): Promise<SaveRecord> {
  try {
    const storage = window.pillowfort?.storage;
    if (storage?.get) {
      const raw = await Promise.race([
        storage.get<Partial<SaveRecord> | null>(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (raw && typeof raw === 'object') {
        return {
          bestProfit: Number.isFinite(raw.bestProfit) ? Number(raw.bestProfit) : 0,
          bestAccuracy: Number.isFinite(raw.bestAccuracy) ? Number(raw.bestAccuracy) : 0,
          shiftsCompleted: Number.isFinite(raw.shiftsCompleted) ? Number(raw.shiftsCompleted) : 0,
        };
      }
      return { ...DEFAULT_SAVE };
    }
    const local = window.localStorage.getItem(STORAGE_KEY);
    if (local) {
      const parsed = JSON.parse(local) as Partial<SaveRecord>;
      return {
        bestProfit: Number.isFinite(parsed.bestProfit) ? Number(parsed.bestProfit) : 0,
        bestAccuracy: Number.isFinite(parsed.bestAccuracy) ? Number(parsed.bestAccuracy) : 0,
        shiftsCompleted: Number.isFinite(parsed.shiftsCompleted) ? Number(parsed.shiftsCompleted) : 0,
      };
    }
  } catch {
    const mem = memFallback.get(STORAGE_KEY);
    if (mem) {
      try {
        return { ...DEFAULT_SAVE, ...JSON.parse(mem) };
      } catch {
        return { ...DEFAULT_SAVE };
      }
    }
  }
  return { ...DEFAULT_SAVE };
}

export async function saveRecords(record: SaveRecord): Promise<void> {
  const clean: SaveRecord = {
    bestProfit: Math.max(0, Math.round(record.bestProfit)),
    bestAccuracy: Math.max(0, Math.min(100, Math.round(record.bestAccuracy))),
    shiftsCompleted: Math.max(0, Math.round(record.shiftsCompleted)),
  };
  try {
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      await storage.set(STORAGE_KEY, clean);
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  } catch {
    memFallback.set(STORAGE_KEY, JSON.stringify(clean));
  }
}
