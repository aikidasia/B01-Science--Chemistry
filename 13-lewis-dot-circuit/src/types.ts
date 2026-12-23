export type ScreenState = 'title' | 'playing' | 'level_clear' | 'gameover';

export type ElementSymbol = 'H' | 'C' | 'N' | 'O' | 'F' | 'Cl' | 'S' | 'P';

export interface AtomSpec {
  id: number;
  symbol: ElementSymbol;
  valence: number;
  targetElectrons: number; // 2 for H, 8 for Period 2
  /** Normalized board coordinates in [-1, 1] */
  nx: number;
  ny: number;
  isCentral?: boolean;
}

export interface BondSpec {
  id: number;
  from: number;
  to: number;
}

export interface PuzzleSpec {
  id: string;
  formula: string;
  name: string;
  charge: number;
  totalValence: number;
  minAbsFCSum: number;
  hint: string;
  atoms: AtomSpec[];
  bonds: BondSpec[];
}

export interface RuntimeAtom {
  spec: AtomSpec;
  lonePairs: number;
  /** Screen-space center computed on layout */
  x: number;
  y: number;
  radius: number;
  /** Computed live metrics */
  electrons: number;
  formalCharge: number;
  octetState: 'incomplete' | 'satisfied' | 'overfilled';
  /** Animation states */
  pulsePhase: number;
  zapFlash: number;
  snapGlow: number;
}

export interface RuntimeBond {
  spec: BondSpec;
  order: 0 | 1 | 2 | 3;
  zapFlash: number;
  snapGlow: number;
  hoverAmount: number;
}

export interface InspectionResult {
  valid: boolean;
  reason: string;
  unstableAtomIds: number[];
  unstableBondIds: number[];
}

export interface SatelliteNode {
  nx: number;
  ny: number;
  targetNx: number;
  targetNy: number;
  snapped: number; // 0..1 animation
  radius: number;
  traceAngle: number;
}

export interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  kind: 'spark' | 'electron' | 'ring';
}

export interface LightningArc {
  points: Array<{ x: number; y: number }>;
  life: number;
  maxLife: number;
  color: string;
}

export interface StylusTrailPoint {
  x: number;
  y: number;
  age: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  levelIndex: number;
  totalLevels: number;
  formula: string;
  remainingElectrons: number;
  totalValence: number;
  shiftTime: number;
  zaps: number;
  completedCount: number;
  eraseMode: boolean;
  muted: boolean;
  player: {
    x: number;
    y: number;
    atomsStabilized: number;
    totalAtoms: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(): void;
  inspectCircuit(): InspectionResult | null;
  purgeFuse(): void;
  solveCurrentForTest(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get?: (key: string) => Promise<string | null>;
        set?: (key: string, value: string) => Promise<void>;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
