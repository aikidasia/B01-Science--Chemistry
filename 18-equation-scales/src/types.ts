export type ElementSymbol =
  | 'H'
  | 'C'
  | 'N'
  | 'O'
  | 'Na'
  | 'Mg'
  | 'Al'
  | 'Cl'
  | 'Ca'
  | 'Fe'
  | 'Zn';

export interface ElementInfo {
  symbol: ElementSymbol;
  name: string;
  atomicMass: number;
  color: number;
  hex: string;
  highlight: number;
  textColor: string;
  radius: number;
}

export interface FormulaSegment {
  symbol: ElementSymbol;
  count: number; // subscript (never modified by player!)
}

export interface MoleculeDef {
  id: string;
  name: string;
  segments: FormulaSegment[];
  atoms: Partial<Record<ElementSymbol, number>>;
  solution: number; // lowest whole-number coefficient
  startCoeff?: number;
}

export interface ReactionDef {
  id: string;
  name: string;
  category: 'SYNTHESIS' | 'DECOMPOSITION' | 'COMBUSTION' | 'REPLACEMENT' | 'REDOX';
  tier: 1 | 2 | 3 | 4;
  reactants: MoleculeDef[];
  products: MoleculeDef[];
  flavor: string;
}

export interface ElementCountSummary {
  symbol: ElementSymbol;
  left: number;
  right: number;
  balanced: boolean;
}

export interface BalanceEvaluation {
  elements: ElementCountSummary[];
  leftMass: number;
  rightMass: number;
  leftAtoms: number;
  rightAtoms: number;
  isBalanced: boolean;
  isReduced: boolean;
  /** Normalized tilt in [-1, +1]: negative tilts left (reactants heavier), positive tilts right (products heavier) */
  tiltTarget: number;
  hint: string;
}

export interface BrassPinDef {
  id: string;
  name: string;
  streakRequired: number;
  tint: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  reactionsCompleted: number;
  unlockedPins: string[];
  muted: boolean;
}

export interface GameHandleState {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  streak: number;
  bestStreak: number;
  reactionIndex: number;
  reactionName: string;
  isBalanced: boolean;
  catalystActive: boolean;
  catalystRemaining: number;
  unlockedPins: string[];
  reactantCoeffs: number[];
  productCoeffs: number[];
  player: { x: number; y: number; pins: number };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setCoefficients?(reactants: number[], products: number[]): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          provider: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
