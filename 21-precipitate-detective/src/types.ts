export type PrecipitateColor = 'NR' | 'WHITE' | 'YELLOW' | 'BLUE' | 'BROWN';

export type GameMode = 'case' | 'endless';
export type ScreenState = 'title' | 'playing' | 'solved' | 'gameover';

export interface CompoundDef {
  id: string;
  formula: string;       // Unicode subscripted formula, e.g. Pb(NO₃)₂
  name: string;          // e.g. Lead(II) nitrate
  cation: string;        // e.g. Pb2+
  anion: string;         // e.g. NO3-
}

export interface ReactionResult {
  hasPrecipitate: boolean;
  color: PrecipitateColor;
  precipitateFormula: string;
  colorLabel: string;
  shortCode: string;     // 'W' | 'Y' | 'B' | 'Br' | 'NR'
  tintHex: number;
  cssColor: string;
}

export interface WellState {
  row: number;           // 0..5 (always row < col for canonical pair)
  col: number;           // 0..5
  drops: number[];       // tube indices currently in well (0, 1, or 2 distinct indices)
  result: ReactionResult | null;
}

export interface TubeState {
  index: number;         // 0..5
  label: string;         // 'A'..'F'
  compoundId: string;    // true hidden compound id
  dropsRemaining: number;
  maxDrops: number;
}

export interface CaseDefinition {
  caseNumber: number;
  title: string;
  compoundIds: string[]; // length 6
}

export interface ScoreBreakdown {
  baseScore: number;
  efficiencyBonus: number;
  timeBonus: number;
  restockPenalty: number;
  wrongGuessPenalty: number;
  caseTotal: number;
}

export interface SaveRecords {
  schemaVersion: number;
  casesSolvedTotal: number;
  bestCaseScore: number;
  bestEndlessScore: number;
  endlessBestStreak: number;
  muted: boolean;
}

export interface GameSnapshot {
  screen: ScreenState;
  mode: GameMode;
  caseNumber: number;
  caseTitle: string;
  score: number;
  dropsUsed: number;
  restocksUsed: number;
  timeRemaining: number;
  streak: number;
  selectedTube: number | null;
  assignedCount: number;
  lives: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startCase(): void;
  startEndless(): void;
  getTubeAssignments(): Record<string, string | null>;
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
        onAutoSave(
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}
