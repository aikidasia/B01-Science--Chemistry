import { SaveRecord } from './types';

const SAVE_KEY = 'redox_rust_rescue_records_v1';

const DEFAULT_SAVE: SaveRecord = {
  schemaVersion: 1,
  highScore: 0,
  bestWave: 1,
  muted: false,
};

const memFallback = new Map<string, unknown>();

function readLocalFallback(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return memFallback.get(key) ?? null;
  }
}

function writeLocalFallback(key: string, value: unknown): void {
  memFallback.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore SecurityError in sandboxed iframes
  }
}

export async function loadRecords(): Promise<SaveRecord> {
  try {
    const storage = window.pillowfort?.storage;
    const raw = storage
      ? await Promise.race([
          storage.get<Partial<SaveRecord>>(SAVE_KEY, null as any),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
        ])
      : (readLocalFallback(SAVE_KEY) as Partial<SaveRecord> | null);

    if (!raw || typeof raw !== 'object') {
      return { ...DEFAULT_SAVE };
    }
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      bestWave: Number.isFinite(raw.bestWave) ? Math.max(1, Number(raw.bestWave)) : 1,
      muted: Boolean(raw.muted),
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export async function saveRecords(record: SaveRecord): Promise<void> {
  const safe: SaveRecord = {
    schemaVersion: 1,
    highScore: Number.isFinite(record.highScore) ? Math.max(0, Math.round(record.highScore)) : 0,
    bestWave: Number.isFinite(record.bestWave) ? Math.max(1, Math.round(record.bestWave)) : 1,
    muted: Boolean(record.muted),
  };
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      await storage.set(SAVE_KEY, safe);
    } else {
      writeLocalFallback(SAVE_KEY, safe);
    }
  } catch {
    writeLocalFallback(SAVE_KEY, safe);
  }
}

export function registerAutoSave(getRecord: () => SaveRecord): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [SAVE_KEY]: getRecord() }),
      { intervalMs: 10000 }
    );
  }
  return () => {};
}

export function setTouchGamepad(active: boolean): void {
  const gp = window.pillowfort?.gamepad;
  if (!gp) return;
  if (!active) {
    gp.setControls(null);
    return;
  }
  gp.setControls({
    dpad: 'wasd',
    a: { label: 'Scan', key: 'E' },
    b: { label: 'Zn', key: '1' },
    x: { label: 'Mg', key: '2' },
    y: { label: 'Seal', key: '3' },
  });
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia?.('(pointer: coarse)').matches ?? false;
  } catch {
    return false;
  }
}
