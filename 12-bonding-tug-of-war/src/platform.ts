import { SaveData } from './types';

const SAVE_KEY = 'bonding_tug_of_war_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  unlockedLevel: 0,
  completedLevels: [],
  muted: false,
};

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

export async function loadSaveData(): Promise<SaveData> {
  try {
    const storage = window.pillowfort?.storage;
    let raw: unknown = null;
    if (storage) {
      raw = await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 800)),
      ]);
    } else {
      const str = safeLocalGet(SAVE_KEY);
      if (str) raw = JSON.parse(str);
    }

    if (!raw || typeof raw !== 'object') {
      return { ...DEFAULT_SAVE, completedLevels: [] };
    }
    const obj = raw as Record<string, unknown>;
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(obj.highScore) ? Number(obj.highScore) : 0,
      unlockedLevel: Number.isFinite(obj.unlockedLevel) ? Math.max(0, Number(obj.unlockedLevel)) : 0,
      completedLevels: Array.isArray(obj.completedLevels)
        ? obj.completedLevels.filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
        : [],
      muted: Boolean(obj.muted),
    };
  } catch {
    return { ...DEFAULT_SAVE, completedLevels: [] };
  }
}

export async function persistSaveData(data: SaveData): Promise<void> {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      await storage.set(SAVE_KEY, data);
    } else {
      safeLocalSet(SAVE_KEY, JSON.stringify(data));
    }
  } catch {
    // Non-fatal in sandboxed contexts
  }
}

export function registerAutoSave(getData: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(() => ({ [SAVE_KEY]: getData() }), { intervalMs: 12000 });
  }
  return () => {};
}

export interface GamepadInput {
  moveX: number;
  moveY: number;
  bondPressed: boolean;
  breakPressed: boolean;
  dampenerPressed: boolean;
}

export class HardwareGamepadPoller {
  private prevBond = false;
  private prevBreak = false;
  private prevDampener = false;

  poll(): GamepadInput {
    const out: GamepadInput = {
      moveX: 0,
      moveY: 0,
      bondPressed: false,
      breakPressed: false,
      dampenerPressed: false,
    };
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return out;
    const pads = navigator.getGamepads();
    for (const pad of pads) {
      if (!pad) continue;
      const ax0 = pad.axes[0] ?? 0;
      const ax1 = pad.axes[1] ?? 0;
      if (Math.abs(ax0) > 0.18) out.moveX = ax0;
      if (Math.abs(ax1) > 0.18) out.moveY = ax1;

      const bondDown = Boolean(pad.buttons[0]?.pressed); // A
      const breakDown = Boolean(pad.buttons[1]?.pressed); // B
      const dampDown = Boolean(pad.buttons[2]?.pressed || pad.buttons[3]?.pressed); // X/Y

      if (bondDown && !this.prevBond) out.bondPressed = true;
      if (breakDown && !this.prevBreak) out.breakPressed = true;
      if (dampDown && !this.prevDampener) out.dampenerPressed = true;

      this.prevBond = bondDown;
      this.prevBreak = breakDown;
      this.prevDampener = dampDown;
      break;
    }
    return out;
  }
}
