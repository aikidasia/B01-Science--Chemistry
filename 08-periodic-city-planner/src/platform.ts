const memStore = new Map<string, string>();

export async function loadSavedValue(key: string): Promise<string | null> {
  try {
    if (window.pillowfort?.storage?.getItem) {
      const result = await Promise.race([
        Promise.resolve(window.pillowfort.storage.getItem(key)),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (result !== null && result !== undefined) return String(result);
    }
  } catch {
    // Fallback below
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memStore.get(key) ?? null;
  }
}

export async function saveValue(key: string, value: string): Promise<void> {
  memStore.set(key, value);
  try {
    if (window.pillowfort?.storage?.setItem) {
      await Promise.resolve(window.pillowfort.storage.setItem(key, value));
      return;
    }
  } catch {
    // Fallback below
  }
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Memory fallback already updated
  }
}

export function isTouchDevice(): boolean {
  return window.matchMedia?.('(pointer: coarse)').matches ?? false;
}
