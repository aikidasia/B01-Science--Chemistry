import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { AvatarConfig, DistrictId, SaveData } from '../types';

const STORAGE_KEY = 'chemistry_world_r01_save';

export const DEFAULT_AVATAR: AvatarConfig = {
  presetId: 'maya',
  name: 'Maya',
  skinColor: '#F4C29F',
  hairColor: '#5B3A29',
  hairStyle: 'bob',
  coatColor: '#FFFFFF',
  shirtColor: '#2EC4B6',
  equippedRareHat: null,
};

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  visitedSpaces: [],
  unlockedHats: [],
  lastDistrictId: 1,
  lastCameraX: 720,
  lastCameraY: 540,
  lastZoom: 0.92,
  avatar: { ...DEFAULT_AVATAR },
  tutorialSeen: false,
  muted: false,
};

function readLocalFallback(): Partial<SaveData> | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<SaveData>;
  } catch {
    return null;
  }
}

function writeLocalFallback(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Sandboxed iframe or private mode — silently ignore
  }
}

function hydrateSave(raw: Partial<SaveData> | null | undefined): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const visited = Array.isArray(raw.visitedSpaces)
    ? Array.from(new Set(raw.visitedSpaces.filter((n) => Number.isInteger(n) && n >= 1 && n <= 50)))
    : [];
  const hats = Array.isArray(raw.unlockedHats)
    ? Array.from(new Set(raw.unlockedHats.filter((s): s is string => typeof s === 'string')))
    : [];
  const district =
    Number.isInteger(raw.lastDistrictId) &&
    (raw.lastDistrictId as number) >= 1 &&
    (raw.lastDistrictId as number) <= 8
      ? (raw.lastDistrictId as DistrictId)
      : 1;
  const avatarRaw: Partial<AvatarConfig> =
    raw.avatar && typeof raw.avatar === 'object' ? (raw.avatar as Partial<AvatarConfig>) : {};
  const avatar: AvatarConfig = {
    ...DEFAULT_AVATAR,
    ...avatarRaw,
    equippedRareHat:
      typeof avatarRaw.equippedRareHat === 'string' && hats.includes(avatarRaw.equippedRareHat)
        ? avatarRaw.equippedRareHat
        : null,
  };
  return {
    schemaVersion: 1,
    visitedSpaces: visited,
    unlockedHats: hats,
    lastDistrictId: district,
    lastCameraX: Number.isFinite(raw.lastCameraX) ? (raw.lastCameraX as number) : DEFAULT_SAVE.lastCameraX,
    lastCameraY: Number.isFinite(raw.lastCameraY) ? (raw.lastCameraY as number) : DEFAULT_SAVE.lastCameraY,
    lastZoom:
      Number.isFinite(raw.lastZoom) && (raw.lastZoom as number) >= 0.5 && (raw.lastZoom as number) <= 1.6
        ? (raw.lastZoom as number)
        : DEFAULT_SAVE.lastZoom,
    avatar,
    tutorialSeen: Boolean(raw.tutorialSeen),
    muted: Boolean(raw.muted),
  };
}

export class StorageSystem {
  private data: SaveData = structuredClone(DEFAULT_SAVE);
  private unsubscribeAutoSave: (() => void) | null = null;

  async init(): Promise<SaveData> {
    let loaded: Partial<SaveData> | null = null;
    try {
      loaded = await loadState<Partial<SaveData> | null>(STORAGE_KEY, null);
    } catch {
      loaded = null;
    }
    if (!loaded) {
      loaded = readLocalFallback();
    }
    this.data = hydrateSave(loaded);
    return this.data;
  }

  getData(): SaveData {
    return this.data;
  }

  update(patch: Partial<SaveData>): void {
    this.data = {
      ...this.data,
      ...patch,
    };
  }

  async persist(): Promise<void> {
    writeLocalFallback(this.data);
    try {
      await saveState(STORAGE_KEY, this.data);
    } catch {
      // Fallback already written
    }
  }

  startAutoSave(snapshotFn: () => Partial<SaveData>): void {
    this.stopAutoSave();
    this.unsubscribeAutoSave = registerAutoSave(
      () => {
        this.update(snapshotFn());
        writeLocalFallback(this.data);
        return { [STORAGE_KEY]: this.data };
      },
      { intervalMs: 10000 }
    );
  }

  stopAutoSave(): void {
    if (this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave();
      this.unsubscribeAutoSave = null;
    }
  }
}
