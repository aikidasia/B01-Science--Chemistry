const memoryStore = new Map<string, string>();

export const platform = {
  async loadBestScore(): Promise<number> {
    try {
      if (window.pillowfort?.storage) {
        const val = await Promise.race([
          window.pillowfort.storage.get<number>('best_score', 0),
          new Promise<number>((resolve) => setTimeout(() => resolve(0), 600)),
        ]);
        return typeof val === 'number' && Number.isFinite(val) ? val : 0;
      }
      const raw = window.localStorage?.getItem('kitchen_alchemy_best');
      return raw ? Number(raw) || 0 : 0;
    } catch {
      const mem = memoryStore.get('best_score');
      return mem ? Number(mem) || 0 : 0;
    }
  },

  async saveBestScore(score: number): Promise<void> {
    try {
      if (window.pillowfort?.storage) {
        await window.pillowfort.storage.set('best_score', score);
        return;
      }
      window.localStorage?.setItem('kitchen_alchemy_best', String(score));
    } catch {
      memoryStore.set('best_score', String(score));
    }
  },
};
