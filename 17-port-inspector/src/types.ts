export type CompoundCategory = 'transition' | 'polyatomic' | 'covalent';

export interface CompoundEntry {
  id: string;
  formula: string;
  correctName: string;
  category: CompoundCategory;
  wrongNames: [string, string, string];
  ruleHint: string;
}

export type ScreenMode = 'title' | 'playing' | 'shift_summary' | 'gameover';

export interface UpgradeState {
  tabTransition: boolean;
  tabPolyatomic: boolean;
  tabCovalent: boolean;
  conveyorBrakes: boolean;
  gullWhistle: boolean;
}

export interface UpgradeDefinition {
  key: keyof UpgradeState;
  name: string;
  cost: number;
  description: string;
}

export interface ShiftSummaryData {
  shift: number;
  score: number;
  credits: number;
  cleared: number;
  mistakes: number;
  accuracy: number;
  upgrades: UpgradeState;
}

export interface GameOverData {
  score: number;
  bestScore: number;
  shift: number;
  accuracy: number;
  reason: string;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  bestScore: number;
  credits: number;
  lives: number;
  maxLives: number;
  shift: number;
  streak: number;
  cratesClearedInShift: number;
  cratesTargetInShift: number;
  activeCrates: number;
  selectedCrateId: number | null;
  gullActive: boolean;
  handbookOpen: boolean;
  relabelOpen: boolean;
  player: {
    inspected: number;
    correct: number;
    mistakes: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(): void;
  openHandbook(): void;
  closeHandbook(): void;
  triggerVip(): void;
  spawnGull(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get: <T = unknown>(key: string, defaultValue?: T) => Promise<T>;
        set: (key: string, value: unknown) => Promise<void>;
        delete: (key: string) => Promise<void>;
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
