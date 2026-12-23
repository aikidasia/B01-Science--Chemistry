import { SaveRecords } from './types';

const STORAGE_KEY = 'precipitate_detective_records_v1';

const DEFAULT_RECORDS: SaveRecords = {
  schemaVersion: 1,
  casesSolvedTotal: 0,
  bestCaseScore: 0,
  bestEndlessScore: 0,
  endlessBestStreak: 0,
  muted: false,
};

const memoryFallback = new Map<string, unknown>();

function safeLocalGet(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return memoryFallback.get(key) ?? null;
  }
}

function safeLocalSet(key: string, value: unknown): void {
  memoryFallback.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sandboxed iframe — keep in memoryFallback only.
  }
}

function sanitizeRecords(raw: unknown): SaveRecords {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_RECORDS };
  }
  const obj = raw as Record<string, unknown>;
  return {
    schemaVersion: 1,
    casesSolvedTotal: Number.isFinite(obj.casesSolvedTotal)
      ? Math.max(0, Number(obj.casesSolvedTotal))
      : 0,
    bestCaseScore: Number.isFinite(obj.bestCaseScore)
      ? Math.max(0, Number(obj.bestCaseScore))
      : 0,
    bestEndlessScore: Number.isFinite(obj.bestEndlessScore)
      ? Math.max(0, Number(obj.bestEndlessScore))
      : 0,
    endlessBestStreak: Number.isFinite(obj.endlessBestStreak)
      ? Math.max(0, Number(obj.endlessBestStreak))
      : 0,
    muted: Boolean(obj.muted),
  };
}

export class PlatformAdapter {
  private records: SaveRecords = { ...DEFAULT_RECORDS };
  private unsubscribeAutoSave: (() => void) | null = null;

  getRecords(): SaveRecords {
    return { ...this.records };
  }

  async hydrate(): Promise<SaveRecords> {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        const loaded = await Promise.race([
          storage.get<SaveRecords>(STORAGE_KEY, DEFAULT_RECORDS),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
        ]);
        this.records = sanitizeRecords(loaded);
      } else {
        this.records = sanitizeRecords(safeLocalGet(STORAGE_KEY));
      }
    } catch {
      this.records = { ...DEFAULT_RECORDS };
    }
    return this.getRecords();
  }

  registerAutoSave(): void {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave && !this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave = storage.onAutoSave(
        () => ({ [STORAGE_KEY]: this.records }),
        { intervalMs: 15000 }
      );
    }
  }

  async saveRecords(patch: Partial<SaveRecords>): Promise<SaveRecords> {
    this.records = sanitizeRecords({ ...this.records, ...patch });
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        await storage.set(STORAGE_KEY, this.records);
      } else {
        safeLocalSet(STORAGE_KEY, this.records);
      }
    } catch {
      // Non-fatal storage error
    }
    return this.getRecords();
  }

  destroy(): void {
    if (this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave();
      this.unsubscribeAutoSave = null;
    }
  }
}
