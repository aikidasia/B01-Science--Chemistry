const memoryStore = new Map<string, string>();

const HIGH_SCORE_KEY = 'ieb_high_score_v1';

async function safeGet(key: string): Promise<string | null> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage && typeof pfStorage.get === 'function') {
      const result = await Promise.race([
        pfStorage.get(key),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (typeof result === 'string') return result;
    }
  } catch {
    // Fall through to safe local fallback
  }

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const val = window.localStorage.getItem(key);
      if (val !== null) return val;
    }
  } catch {
    // Sandboxed iframe without localStorage
  }

  return memoryStore.get(key) ?? null;
}

async function safeSet(key: string, value: string): Promise<void> {
  memoryStore.set(key, value);
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage && typeof pfStorage.set === 'function') {
      await pfStorage.set(key, value);
      return;
    }
  } catch {
    // Fall through to localStorage fallback
  }

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage errors in sandboxed iframes
  }
}

export async function loadHighScore(): Promise<number> {
  const raw = await safeGet(HIGH_SCORE_KEY);
  const parsed = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function saveHighScore(score: number): void {
  const clean = Math.max(0, Math.floor(score));
  void safeSet(HIGH_SCORE_KEY, String(clean));
}
