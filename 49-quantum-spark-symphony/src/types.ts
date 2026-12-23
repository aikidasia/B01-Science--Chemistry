export type SaltId = 'Li' | 'Na' | 'K' | 'Ca' | 'Cu' | 'Ba' | 'Sr';

export interface MetalSalt {
  id: SaltId;
  symbol: SaltId;
  name: string;
  colorName: string;
  wavelengthNm: number;
  hex: string;
  colorNum: number;
  accentNum: number;
  quantumJump: string;
  deltaEv: string;
  spectralLines: number[];
  keyBind: string;
  actUnlocked: number;
}

export interface ActConfig {
  actNumber: number;
  title: string;
  subtitle: string;
  salts: SaltId[];
  cueCount: number;
  baseIntervalSec: number;
  travelTimeSec: number;
  windChance: number;
  windIntervalSec: number;
  doubleShellChance: number;
}

export type TimingGrade = 'PERFECT' | 'GREAT' | 'GOOD' | 'WRONG' | 'DRIFTED' | 'MISSED';

export interface FestivalCue {
  id: number;
  saltId: SaltId;
  spawnTime: number;
  targetTime: number;
  resolved: boolean;
  result?: TimingGrade;
  isFinale?: boolean;
}

export type TrophyTier = 'GOLD' | 'SILVER' | 'BRONZE' | 'PARTICIPANT';

export interface ShowSummaryData {
  score: number;
  highScore: number;
  accuracy: number;
  maxCombo: number;
  perfectCount: number;
  greatCount: number;
  goodCount: number;
  missCount: number;
  totalCues: number;
  actsCompleted: number;
  completedShow: boolean;
  trophy: TrophyTier;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestAccuracy: number;
  bestTrophy: TrophyTier;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  combo: number;
  multiplier: number;
  act: number;
  packedSalt: SaltId;
  shieldActive: boolean;
  shieldCooldown: number;
  overloadActive: boolean;
  overloadCharge: number;
  windActive: boolean;
  cuesResolved: number;
  cuesTotal: number;
  accuracy: number;
  player: { x: number; y: number; pose: string };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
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
          collector: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
        hide?(): void;
      };
    };
  }
}
