export type GameScreen = 'title' | 'playing' | 'gameover';

export type VialColorKey = 'vial_cyan' | 'vial_amber' | 'vial_magenta';

export interface IsotopeDef {
  label: string;
  massNumber: number;
  atomicMass: number;
  naturalAbundance: number; // reference % (0-100)
  vialTexture: VialColorKey;
  accentHex: number;
  accentCss: string;
}

export interface VaultLevel {
  id: number;
  symbol: string;
  name: string;
  atomicNumber: number;
  targetMass: number;
  tolerance: number;
  isotopes: IsotopeDef[];
  initialAbundances: number[];
  flavorNote: string;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  lives: number;
  levelIndex: number;
  totalLevels: number;
  elementName: string;
  elementSymbol: string;
  targetMass: number;
  currentMass: number;
  tolerance: number;
  withinTolerance: boolean;
  abundances: number[];
  locked: boolean;
  lockRemaining: number;
  mistakes: number;
  victory: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?(): void;
  setAbundances?(values: number[]): void;
  calibrate?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(cb: () => Record<string, unknown>, opts?: { intervalMs?: number }): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
