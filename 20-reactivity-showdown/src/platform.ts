const memoryFallback = new Map<string, string>();
const STORAGE_KEY_BEST = 'reactivity_showdown_best_v1';

export async function loadBestScore(): Promise<number> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.getItem) {
      const raw = await Promise.race([
        Promise.resolve(pfStorage.getItem(STORAGE_KEY_BEST)),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 400)),
      ]);
      const parsed = raw ? parseInt(raw, 10) : 0;
      return Number.isFinite(parsed) ? parsed : 0;
    }
  } catch {
    // Fall through to local/memory fallback
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_BEST);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    const raw = memoryFallback.get(STORAGE_KEY_BEST);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  }
}

export function saveBestScore(score: number): void {
  const val = String(Math.max(0, Math.floor(score)));
  memoryFallback.set(STORAGE_KEY_BEST, val);
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.setItem) {
      void Promise.resolve(pfStorage.setItem(STORAGE_KEY_BEST, val)).catch(() => {});
      return;
    }
  } catch {
    // Fall through
  }
  try {
    window.localStorage.setItem(STORAGE_KEY_BEST, val);
  } catch {
    // Sandboxed iframe — memoryFallback already updated
  }
}
