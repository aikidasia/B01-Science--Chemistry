const memoryFallback = new Map<string, unknown>();

export async function loadHighScore(): Promise<number> {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      const val = await Promise.race([
        storage.get<number>('high_score', 0),
        new Promise<number>((resolve) => setTimeout(() => resolve(0), 600)),
      ]);
      return Number.isFinite(val) ? val : 0;
    }
    const raw = window.localStorage.getItem('isotope_vault_high_score');
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    const val = memoryFallback.get('high_score');
    return typeof val === 'number' && Number.isFinite(val) ? val : 0;
  }
}

export async function saveHighScore(score: number): Promise<void> {
  const safeScore = Math.max(0, Math.round(score));
  memoryFallback.set('high_score', safeScore);
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      await storage.set('high_score', safeScore);
      return;
    }
    window.localStorage.setItem('isotope_vault_high_score', String(safeScore));
  } catch {
    // Sandboxed iframe without pillowfort.storage — memory fallback already updated
  }
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia?.('(pointer: coarse)').matches ?? false;
  } catch {
    return false;
  }
}
