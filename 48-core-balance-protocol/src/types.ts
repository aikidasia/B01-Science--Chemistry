export type GameScreen = 'title' | 'playing' | 'shift_complete' | 'gameover';

export type LossReason = 'meltdown' | 'blackout' | null;

export interface NuclideTerm {
  /** Mass number A (top-left superscript) */
  mass: number;
  /** Atomic/charge number Z (bottom-left subscript) */
  atomic: number;
  /** Element or particle symbol (e.g. "U", "He", "e", "n") */
  symbol: string;
  /** Optional stoichiometric coefficient (e.g. 3 for "3 ¹₀n") */
  coeff?: number;
}

export type EquationCategory =
  | 'ALPHA DECAY'
  | 'BETA DECAY'
  | 'NEUTRON FISSION'
  | 'FUSION & CAPTURE';

export interface NuclearEquation {
  id: string;
  category: EquationCategory;
  /** Left-hand reactants */
  reactants: NuclideTerm[];
  /** Right-hand products; the missing slot has isMissing = true */
  products: (NuclideTerm & { isMissing?: boolean })[];
  /** Correct missing term */
  answer: NuclideTerm;
  /** Two plausible distractors */
  distractors: NuclideTerm[];
  /** Concise chemistry hint */
  hint: string;
}

export interface SaveData {
  bestScore: number;
  highestShift: number;
  totalEquations: number;
  totalLeaksSealed: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  lives: number;
  shift: number;
  shiftTimeLeft: number;
  shiftDuration: number;
  kFactor: number;
  temperature: number;
  cityPower: number;
  gridStability: number;
  rodDepth: number;
  coolantCooldown: number;
  equationsSolved: number;
  equationStreak: number;
  leaksSealed: number;
  activeLeakPipe: number; // -1 if none, 0 or 1 for pipe index
  leakSeverity: number; // 0..1
  autoBalancerLevel: number;
  autoBalancerEnabled: boolean;
  lossReason: LossReason;
  muted: boolean;
  player: {
    x: number;
    y: number;
    rodDepth: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get(key: string): Promise<string | null>;
        set(key: string, value: string): Promise<void>;
        remove?(key: string): Promise<void>;
      };
      gamepad?: {
        setControls(config: unknown): void;
        hide?(): void;
      };
    };
  }
}
