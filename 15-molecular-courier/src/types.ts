export type CoatingType = 'alkane' | 'ketone' | 'water';

export type SurfaceType = 'bench' | 'wax' | 'polar' | 'glass';

export interface CoatingSpec {
  id: CoatingType;
  keyNum: string;
  label: string;
  shortLabel: string;
  forceName: string;
  color: number;
  hexColor: string;
  accentHex: string;
  textureKey: string;
  /** Visual scale relative to base courier_water height (248px opaque) */
  baseScaleFactor: number;
  /** Heat gained per second in a Bunsen heat vent */
  ventHeatRate: number;
  /** Heat gained per second during a Thermal Surge */
  surgeHeatRate: number;
  /** Max downward slide speed (px/s) when clinging to a hydrophilic glass wall */
  glassSlideSpeed: number;
  /** Max downward slide speed (px/s) when clinging to a polar ceramic wall */
  polarSlideSpeed: number;
  /** Whether this coating can wall-jump off glass walls */
  canClingGlass: boolean;
  /** Whether this coating can wall-jump off polar walls */
  canClingPolar: boolean;
  /** Speed multiplier on nonpolar wax surfaces */
  waxSpeedMult: number;
  /** Whether freezing patches lock this coating in ice */
  freezesInCryo: boolean;
}

export const COATINGS: Record<CoatingType, CoatingSpec> = {
  alkane: {
    id: 'alkane',
    keyNum: '1',
    label: 'Nonpolar Alkane',
    shortLabel: 'Alkane',
    forceName: 'London Dispersion',
    color: 0xe6a130,
    hexColor: '#e6a130',
    accentHex: '#fff0c2',
    textureKey: 'courier_alkane',
    baseScaleFactor: 248 / 425,
    ventHeatRate: 82,
    surgeHeatRate: 64,
    glassSlideSpeed: 360,
    polarSlideSpeed: 320,
    canClingGlass: false,
    canClingPolar: false,
    waxSpeedMult: 1.52,
    freezesInCryo: false,
  },
  ketone: {
    id: 'ketone',
    keyNum: '2',
    label: 'Polar Ketone',
    shortLabel: 'Ketone',
    forceName: 'Dipole-Dipole',
    color: 0xa454c4,
    hexColor: '#a454c4',
    accentHex: '#f1d6ff',
    textureKey: 'courier_ketone',
    baseScaleFactor: 248 / 411,
    ventHeatRate: 36,
    surgeHeatRate: 28,
    glassSlideSpeed: 155,
    polarSlideSpeed: 38,
    canClingGlass: true,
    canClingPolar: true,
    waxSpeedMult: 0.96,
    freezesInCryo: false,
  },
  water: {
    id: 'water',
    keyNum: '3',
    label: 'Water / Alcohol',
    shortLabel: 'H-Bond',
    forceName: 'Hydrogen Bonding',
    color: 0x2ba8d9,
    hexColor: '#2ba8d9',
    accentHex: '#d2f4ff',
    textureKey: 'courier_water',
    baseScaleFactor: 1.0,
    ventHeatRate: 0,
    surgeHeatRate: 3,
    glassSlideSpeed: 32,
    polarSlideSpeed: 72,
    canClingGlass: true,
    canClingPolar: true,
    waxSpeedMult: 0.78,
    freezesInCryo: true,
  },
};

export const COATING_ORDER: CoatingType[] = ['alkane', 'ketone', 'water'];

export interface PlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  surface: SurfaceType;
}

export interface HeatZoneDef {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Y position of the Bunsen burner nozzle at the bottom of the heat column */
  burnerY: number;
}

export interface CryoZoneDef {
  x: number;
  y: number;
  w: number;
  h: number;
  nozzleSide: 'left' | 'right' | 'top';
}

export interface EnzymeDef {
  x: number;
  y: number;
}

export interface CheckpointDef {
  x: number;
  y: number;
}

export interface SurgeConfig {
  enabled: boolean;
  intervalSec: number;
  warningSec: number;
  activeSec: number;
}

export interface LevelDef {
  id: number;
  title: string;
  subtitle: string;
  chemistryTip: string;
  worldWidth: number;
  worldHeight: number;
  spawn: { x: number; y: number };
  goal: { x: number; y: number };
  startCoating: CoatingType;
  parSwaps3Star: number;
  parSwaps2Star: number;
  platforms: PlatformDef[];
  heatZones: HeatZoneDef[];
  cryoZones: CryoZoneDef[];
  enzymes: EnzymeDef[];
  checkpoints: CheckpointDef[];
  surge: SurgeConfig;
  signposts: Array<{ x: number; y: number; text: string }>;
}

export interface SaveData {
  starsByLevel: Record<number, number>;
  bestScore: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'levelcomplete' | 'gameover';
  score: number;
  lives: number;
  levelIndex: number;
  coating: CoatingType;
  swapsUsed: number;
  perfectSwaps: number;
  heat: number;
  frozen: boolean;
  enzymeTimer: number;
  surgePhase: 'idle' | 'warning' | 'active';
  player: { x: number; y: number; vx: number; vy: number; grounded: boolean } | null;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel?(index: number): void;
  setCoating?(c: CoatingType): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        clear(): Promise<void>;
        keys(): Promise<string[]>;
      };
      gamepad?: {
        setControls(controls: {
          dpad?: true | 'arrows' | 'wasd';
          a?: true | string | { label: string; key: string };
          b?: true | string | { label: string; key: string };
          y?: true | string | { label: string; key: string };
          x?: true | string | { label: string; key: string };
        } | null): void;
      };
    };
  }
}
