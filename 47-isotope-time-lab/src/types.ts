export type IsotopeId = 'C-14' | 'K-40' | 'U-238';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface IsotopeInfo {
  id: IsotopeId;
  parentSymbol: string;
  daughterSymbol: string;
  halfLifeYears: number;
  halfLifeLabel: string;
  parentColorHex: number;
  daughterColorHex: number;
  tagClass: string;
  materialScope: string;
}

export interface Specimen {
  id: string;
  index: number;
  name: string;
  spriteKey: string;
  isotope: IsotopeId;
  wing: 'standard' | 'forgery';
  dossierNote: string;
  /** Target half-life step (0..6) matching the mass-spectrometer reading */
  targetHalfLives: number;
  /** True if this specimen is a modern forgery in the Special Exhibit Wing */
  isForgery: boolean;
  /** Optional dealer claim shown on forgery dossiers */
  claimedAgeText?: string;
  /** Historical era name revealed upon successful dating */
  eraName: string;
  /** Museum fact revealed upon mastery */
  museumFact: string;
}

export interface SaveData {
  solvedIds: string[];
  score: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  currentCaseIndex: number;
  currentCaseId: string;
  halfLifeStep: number;
  parentAtoms: number;
  daughterAtoms: number;
  targetHalfLives: number;
  solvedCount: number;
  totalCases: number;
  forgeryWingUnlocked: boolean;
  quantumResets: number;
  player: {
    caseIndex: number;
    halfLifeStep: number;
    parentPercent: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  stepForward(): void;
  stepBackward(): void;
  submitEstimate(): void;
  flagForgery(): void;
  selectCase(index: number): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        onAutoSave?: (
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string }
        ) => () => void;
      };
      gamepad?: {
        setControls(controls: unknown | null): void;
      };
    };
  }
}
