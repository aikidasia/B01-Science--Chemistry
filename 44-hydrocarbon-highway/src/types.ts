export type IsotopeType = 'C12' | 'C13';
export type ToolMode = 'build' | 'erase';
export type GameScreen = 'title' | 'playing' | 'shop' | 'gameover';

export interface CarbonNode {
  id: string;
  col: number;
  row: number;
  isotope: IsotopeType;
}

export interface BondEdge {
  id: string;
  a: string; // node id
  b: string; // node id
  order: 1 | 2 | 3;
}

export interface MoleculeAnalysis {
  valid: boolean;
  connected: boolean;
  empty: boolean;
  carbonCount: number;
  hydrogenCount: number;
  formula: string;
  formulaPlain: string;
  iupacName: string;
  commonName: string | null;
  displayName: string;
  family: 'Alkane' | 'Alkene' | 'Alkyne' | 'Cycloalkane' | 'Cycloalkene' | 'Polyene' | 'Fragment' | 'Empty';
  boilingPointC: number;
  octaneRating: number;
  hasRing: boolean;
  maxBondOrder: number;
  doubleBondCount: number;
  tripleBondCount: number;
  branchCount: number;
  longestChain: number;
  c13Count: number;
  statusNote: string;
}

export interface FuelOrder {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  hint: string;
  targetNames?: string[]; // matches iupacName or commonName (lowercase)
  targetFormula?: string; // e.g. 'C6H14'
  minOctane?: number;
  maxOctane?: number;
  minBoilingPointC?: number;
  maxBoilingPointC?: number;
  requireRing?: boolean;
  minC13?: number;
  rewardCredits: number;
  scarcityTrigger?: {
    scarceIsotope: IsotopeType;
    limit: number;
    durationSec: number;
    message: string;
  };
}

export interface ScarcityState {
  active: boolean;
  scarceIsotope: IsotopeType | null;
  remainingStock: number;
  maxStock: number;
  timeLeft: number;
  message: string;
}

export interface SavedProgress {
  bestScore: number;
  highestOrder: number;
  clampLevel: number;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    credits: number;
    lives: number;
    orderIndex: number;
    orderTitle: string;
    clampLevel: number;
    molecule: MoleculeAnalysis;
    player: {
      tool: ToolMode;
      selectedIsotope: IsotopeType;
      carbonCount: number;
      bondCount: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
  placeCarbon?: (col: number, row: number, isotope?: IsotopeType) => boolean;
  cycleBond?: (colA: number, rowA: number, colB: number, rowB: number) => boolean;
  clearBoard?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        getItem(key: string): Promise<string | null>;
        setItem(key: string, value: string): Promise<void>;
        removeItem(key: string): Promise<void>;
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}
