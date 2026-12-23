export type GameScreen = 'title' | 'playing' | 'gameover';

export type IonType = 'acid' | 'base'; // acid = H+, base = OH-
export type BufferType = 'hco3' | 'h2co3'; // hco3 neutralizes H+, h2co3 neutralizes OH-

export type FailReason =
  | 'none'
  | 'acidosis'
  | 'alkalosis'
  | 'hco3_depleted'
  | 'h2co3_depleted';

export interface SavedRecords {
  highScore: number;
  bestWave: number;
  muted: boolean;
}

export interface PlayerSnapshot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  hco3: number;
  h2co3: number;
  energy: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  wave: number;
  bestWave: number;
  lives: number;
  ph: number;
  hco3: number;
  h2co3: number;
  energy: number;
  combo: number;
  neutralized: number;
  surgeActive: boolean;
  failReason: FailReason;
  player: PlayerSnapshot;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restartGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          callback: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
