const memoryStore = new Map<string, string>();
const HIGH_SCORE_KEY = 'dome_pressure_panic_highscore_v1';

export async function loadHighScore(): Promise<number> {
  try {
    if (window.pillowfort?.storage) {
      const raw = await Promise.race([
        window.pillowfort.storage.get(HIGH_SCORE_KEY),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
      ]);
      const parsed = raw ? parseInt(raw, 10) : 0;
      return Number.isFinite(parsed) ? parsed : 0;
    }
    const raw = window.localStorage.getItem(HIGH_SCORE_KEY);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    const raw = memoryStore.get(HIGH_SCORE_KEY);
    return raw ? parseInt(raw, 10) || 0 : 0;
  }
}

export async function saveHighScore(score: number): Promise<void> {
  const val = String(Math.floor(score));
  memoryStore.set(HIGH_SCORE_KEY, val);
  try {
    if (window.pillowfort?.storage) {
      await window.pillowfort.storage.set(HIGH_SCORE_KEY, val);
    } else {
      window.localStorage.setItem(HIGH_SCORE_KEY, val);
    }
  } catch {
    // Ignore storage errors inside restricted sandbox iframes
  }
}
