const memStore = new Map<string, string>();

export async function loadBestScore(): Promise<number> {
  try {
    if (window.pillowfort?.storage?.get) {
      const val = await Promise.race([
        window.pillowfort.storage.get('vsepr_best_score'),
        new Promise<null>((r) => setTimeout(() => r(null), 400)),
      ]);
      if (typeof val === 'number' && Number.isFinite(val)) return val;
    }
  } catch {
    // ignore platform errors
  }
  try {
    const raw = window.localStorage.getItem('vsepr_best_score');
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) return parsed;
    }
  } catch {
    const fallback = memStore.get('vsepr_best_score');
    if (fallback) return Number(fallback) || 0;
  }
  return 0;
}

export async function saveBestScore(score: number): Promise<void> {
  memStore.set('vsepr_best_score', String(score));
  try {
    if (window.pillowfort?.storage?.set) {
      await window.pillowfort.storage.set('vsepr_best_score', score);
      return;
    }
  } catch {
    // ignore
  }
  try {
    window.localStorage.setItem('vsepr_best_score', String(score));
  } catch {
    // sandboxed iframe fallback already stored in memStore
  }
}

export function isCoarsePointer(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
}

export function pulseHaptic(ms = 14): void {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // unsupported
  }
}
