export type TileType = 'grass' | 'water' | 'stone' | 'soil' | 'wood' | 'tank';

export type AmendmentId = 'vinegar' | 'lemon' | 'baking_soda' | 'lime';

export interface AmendmentDef {
  id: AmendmentId;
  name: string;
  delta: number;
  kind: 'acid' | 'base';
  colorHex: string;
  colorNum: number;
  shortDesc: string;
}

export interface SamplingSpotConfig {
  id: string;
  name: string;
  organism: string;
  col: number;
  row: number;
  initialPh: number;
  targetMin: number;
  targetMax: number;
  kind: 'pond' | 'soil' | 'tank';
  hint: string;
}

export interface WildlifeSpawn {
  type: 'frog' | 'fish' | 'dragonfly';
  col: number;
  row: number;
  spotId?: string;
}

export interface OtterPatrol {
  waypoints: Array<{ col: number; row: number }>;
  bumpIntervalSec: number;
}

export interface RegionConfig {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  badgeName: string;
  unlockReward?: 'droppers' | 'meter' | 'soil_badge' | 'master';
  unlockDescription: string;
  cols: number;
  rows: number;
  grid: string[]; // Legend: G=grass, W=water, S=stepping stone, D=soil, B=boardwalk wood, T=aquarium tank
  playerStart: { col: number; row: number };
  spots: SamplingSpotConfig[];
  wildlife: WildlifeSpawn[];
  decorations: Array<{ col: number; row: number; type: 'cattails' | 'tank' }>;
  otter?: OtterPatrol;
  springThawIntervalSec?: number;
  introBanner: string;
}

export interface SpotRuntimeState {
  config: SamplingSpotConfig;
  ph: number;
  tested: boolean;
  restored: boolean;
  cooldownSec: number;
  overcorrectCount: number;
}

export interface SaveData {
  schemaVersion: number;
  completedRegions: string[];
  badges: string[];
  hasDroppers: boolean;
  hasDigitalMeter: boolean;
  score: number;
  currentRegionIndex: number;
  muted: boolean;
}

export interface HudSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  regionIndex: number;
  regionName: string;
  restoredCount: number;
  totalSpots: number;
  score: number;
  hasDroppers: boolean;
  hasDigitalMeter: boolean;
  badges: string[];
  completedRegions: string[];
  activeSpot: SpotRuntimeState | null;
  inRange: boolean;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    regionIndex: number;
    regionName: string;
    restoredSpots: number;
    totalSpots: number;
    hasDroppers: boolean;
    hasDigitalMeter: boolean;
    player: { x: number; y: number; col: number; row: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(regionIndex?: number): void;
  selectRegion(regionIndex: number): void;
  dipNearest(): boolean;
  applyAmendment(id: AmendmentId): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          cb: (reason: string) => Record<string, unknown> | void,
          opts?: { intervalMs?: number; key?: string }
        ) => () => void;
      };
      gamepad?: {
        setControls(controls: unknown): void;
      };
    };
  }
}
