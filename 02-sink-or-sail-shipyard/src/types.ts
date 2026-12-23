export type MaterialId = 'cork' | 'wood' | 'aluminum' | 'steel' | 'ballast' | 'crate' | 'heavy_crate';
export type BuildableMaterialId = 'cork' | 'wood' | 'aluminum' | 'steel' | 'ballast';
export type ToolId = BuildableMaterialId | 'erase';
export type LiquidId = 'freshwater' | 'saltwater' | 'oil';
export type GamePhase = 'title' | 'build' | 'sail' | 'victory' | 'failed';
export type MedalTier = 'none' | 'bronze' | 'silver' | 'gold';

export interface MaterialDef {
  id: MaterialId;
  name: string;
  shortName: string;
  textureKey: string;
  mass: number;       // kg per 1.0 L (or g per 1.0 cm^3)
  volume: number;     // 1.0 unit per cell
  strength: number;   // resistance to crushing & bending
  cost: number;
  buildable: boolean;
  colorHex: number;
  description: string;
}

export interface LiquidDef {
  id: LiquidId;
  name: string;
  density: number;    // g/cm^3
  surfaceColor: number;
  deepColor: number;
  foamColor: number;
  waveAmp: number;
  viscosity: number;
}

export interface FixedCrate {
  col: number;
  row: number;
  heavy?: boolean;
}

export interface LevelDef {
  id: number;
  name: string;
  liquid: LiquidId;
  harborLength: number; // px to sail from launch to delivery dock
  crates: FixedCrate[];
  goldBudget: number;
  silverBudget: number;
  goldTimeSec: number;
  tip: string;
  starterBlocks?: Array<{ col: number; row: number; material: BuildableMaterialId }>;
}

export interface BargeStats {
  totalMass: number;
  totalVolume: number;
  avgDensity: number;
  cost: number;
  blockCount: number;
  crateCount: number;
  comCol: number;
  comRow: number;
  maxStressRatio: number;
  weakestCol: number;
  isConnected: boolean;
  willFloat: boolean;
}

export interface SaveData {
  schemaVersion: number;
  currentLevel: number;
  unlockedLevel: number;
  medals: Record<number, MedalTier>;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    phase: GamePhase;
    level: number;
    score: number;
    lives: number;
    avgDensity: number;
    liquidDensity: number;
    cost: number;
    sailProgress: number;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel?(levelId: number): void;
  launchBarge?(): void;
  resetToDrydock?(): void;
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
          options?: { intervalMs?: number; key?: string }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
