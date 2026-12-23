export type ScreenState = 'title' | 'playing' | 'gameover';
export type StageId = 1 | 2 | 3;
export type VialBuffType = 'credits' | 'stabilize' | 'calibrate';

export interface ElementEntry {
  symbol: string;
  name: string;
  massPct: number;
  atomicMass: number;
  moles: number;
  moleChoices: number[];
  ratio: number;
  ratioChoices: number[];
  empiricalCount: number;
  molecularCount: number;
}

export interface ChemistrySample {
  id: number;
  code: string;
  name: string;
  compoundName: string;
  coreTint: number;
  targetMolarMass: number;
  empiricalMolarMass: number;
  wholeMultiplier: number; // 1, 2, or 3 to clear fractional ratios
  molecularFactor: number; // 1..6 to match targetMolarMass
  elements: ElementEntry[];
  tutorialHint?: string;
}

export interface ActiveBuffState {
  doubleCredits: boolean;
  stabilizeRemaining: number; // seconds
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  totalPodsCracked: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  credits: number;
  highScore: number;
  lives: number;
  sampleIndex: number;
  totalSamples: number;
  stage: StageId;
  streak: number;
  bestStreak: number;
  boostMultiplier: number;
  boostTimer: number;
  boostMaxTimer: number;
  podOpen: boolean;
  powerFluctuating: boolean;
  muted: boolean;
  buffs: ActiveBuffState;
  player: {
    x: number;
    y: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  solveCurrentStage(): void;
  triggerSmokeMistake(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          callback: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
