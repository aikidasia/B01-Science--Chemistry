export type FamilyId =
  | 'alkali'
  | 'alkaline_earth'
  | 'transition'
  | 'nonmetal'
  | 'halogen'
  | 'noble';

export type UpgradeId = 'scanner' | 'stabilizer' | 'fast_zoning';

export interface ElementData {
  atomicNumber: number;
  symbol: string;
  name: string;
  group: number;   // 1..18
  period: number;  // 1..7
  family: FamilyId;
  valence: string;
  waterReactivity: string;
  conductivity: string;
  luster: string;
  state: 'Solid' | 'Liquid' | 'Gas';
  architectNote: string;
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  maxPeriod: number;
  /** Elements pre-built as helpful neighborhood landmarks */
  anchors: number[];
  /** Atomic numbers of element residents the player must place */
  residents: number[];
  /** Whether to hide the explicit atomic number on cards for harder deduction */
  hideAtomicNumber?: boolean;
  /** Seconds between Radioactive Inspector audits */
  auditInterval: number;
}

export interface PlacedTile {
  element: ElementData;
  placedGroup: number;
  placedPeriod: number;
  isCorrect: boolean;
  isAnchor: boolean;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'level_complete' | 'gameover' | 'victory';
  levelIndex: number;
  levelName: string;
  score: number;
  credits: number;
  lives: number;
  placedCorrect: number;
  totalTargets: number;
  faultyCount: number;
  streak: number;
  auditTimer: number;
  auditInterval: number;
  selectedAtomicNumber: number | null;
  upgrades: Record<UpgradeId, boolean>;
  player: {
    x: number;
    y: number;
    hoveredGroup: number | null;
    hoveredPeriod: number | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectElement(atomicNumber: number): void;
  placeAt(group: number, period: number): boolean;
  nextLevel(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        getItem?(key: string): Promise<string | null> | string | null;
        setItem?(key: string, value: string): Promise<void> | void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
