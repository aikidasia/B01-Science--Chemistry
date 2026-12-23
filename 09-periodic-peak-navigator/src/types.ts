export type TrendType = 'ionization' | 'radius' | 'electronegativity';
export type TrendDirection = 'ascend' | 'descend';
export type ScreenState = 'title' | 'playing' | 'sector_clear' | 'gameover';
export type GridDir = 'up' | 'down' | 'left' | 'right';

export interface ElementData {
  z: number;
  symbol: string;
  name: string;
  period: number; // 1..5 (row = period - 1)
  group: number;  // 1, 2, 13, 14, 15, 16, 17, 18
  col: number;    // 0..7 in main-group grid
  row: number;    // 0..4
  category: string;
  ionization: number;         // kJ/mol (first ionization energy)
  radius: number;             // pm (empirical/covalent-consistent atomic radius)
  electronegativity: number | null; // Pauling scale (null for Noble Gases)
}

export interface SectorConfig {
  id: number;
  name: string;
  shortLabel: string;
  trend: TrendType;
  direction: TrendDirection;
  startSymbol: string;
  crystals: string[];
  isotopes: string[];
  upgradeTile?: string;
  takeaway: string;
}

export interface TileRuntime {
  element: ElementData;
  key: string;
  worldX: number;
  worldZ: number;
  currentHeight: number;
  targetHeight: number;
  hasCrystal: boolean;
  crystalCollected: boolean;
  hasUpgrade: boolean;
  upgradeCollected: boolean;
  isIsotope: boolean;
  isotopeState: 'intact' | 'cracking' | 'collapsed';
  isotopeTimer: number;
}

export interface MoveEvaluation {
  legal: boolean;
  reason: string;
  shieldDelta: number;
  isInertHazard?: boolean;
}

export interface PersistentProgress {
  schemaVersion: number;
  highScore: number;
  highestSector: number;
  muted: boolean;
}

export interface GameSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  shield: number;
  maxShield: number;
  sectorIndex: number;
  sectorName: string;
  trend: TrendType;
  direction: TrendDirection;
  crystalsCollected: number;
  crystalsTotal: number;
  spectrometerLevel: number;
  shieldBurstActive: boolean;
  shieldBurstRemaining: number;
  shieldBurstCooldown: number;
  player: {
    symbol: string;
    col: number;
    row: number;
    x: number;
    y: number;
    z: number;
  };
  ready: boolean;
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(sectorIndex?: number): void;
  move(dir: GridDir): boolean;
  triggerShield(): boolean;
  moveToTile(symbol: string): boolean;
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
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
