export type ReactionType =
  | 'synthesis'
  | 'decomposition'
  | 'single'
  | 'double'
  | 'combustion';

export type JunctionId = 'J1' | 'J2' | 'J3' | 'J4';
export type SwitchDir = 'up' | 'down';
export type GameScreen = 'title' | 'playing' | 'gameover';

export interface ReactionItem {
  id: string;
  equation: string;
  type: ReactionType;
  tier: 1 | 2 | 3;
  /** Visual element group dots shown on the cargo badge (not bay-color spoilers) */
  cargoPattern: string[];
}

export interface BayConfig {
  index: number;
  type: ReactionType;
  label: string;
  shortLabel: string;
  pattern: string;
  colorHex: string;
  colorNum: number;
  glowHex: string;
  spriteKey: string;
  /** Normalized yard coordinates (0..1) */
  nx: number;
  ny: number;
}

export interface SaveData {
  schemaVersion: number;
  bestScore: number;
  shiftsCompleted: number;
  bestCombo: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  lives: number;
  maxLives: number;
  combo: number;
  maxCombo: number;
  pressure: number;
  shields: number;
  shieldActive: boolean;
  carsRouted: number;
  carsCorrect: number;
  targetCars: number;
  activeCarCount: number;
  smokeLevel: number;
  paused: boolean;
  shiftWon: boolean;
  junctions: Record<JunctionId, SwitchDir>;
  bayCooldowns: Record<ReactionType, number>;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  toggleJunction(id: JunctionId): void;
  activateShield(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete?(key: string): Promise<void>;
        onAutoSave?(
          cb: () => Record<string, unknown>,
          opts?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
        hide?(): void;
      };
    };
  }
}
