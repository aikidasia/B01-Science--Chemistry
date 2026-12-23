const memoryStore = new Map<string, string>();

function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

function safeLocalSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    memoryStore.set(key, value);
  }
}

export async function loadBestScore(): Promise<number> {
  const storage = window.pillowfort?.storage;
  if (storage?.get) {
    try {
      const val = await Promise.race([
        storage.get<number>('port_inspector_best_score', 0),
        new Promise<number>((resolve) => setTimeout(() => resolve(0), 600)),
      ]);
      return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
    } catch {
      return 0;
    }
  }
  const raw = safeLocalGet('port_inspector_best_score');
  const parsed = raw ? Number(raw) : 0;
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
}

export async function saveBestScore(score: number): Promise<void> {
  const clean = Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0;
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    try {
      await storage.set('port_inspector_best_score', clean);
      return;
    } catch {
      // fall through
    }
  }
  safeLocalSet('port_inspector_best_score', String(clean));
}

export function registerAutoSave(getSnapshot: () => Record<string, unknown>): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    try {
      return storage.onAutoSave(getSnapshot, { intervalMs: 12000 });
    } catch {
      return () => {};
    }
  }
  return () => {};
}

export function vibrateLight(ms = 14): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore unsupported environments
  }
}
