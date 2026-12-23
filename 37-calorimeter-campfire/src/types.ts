export type MaterialId = 'water' | 'aluminum' | 'iron' | 'copper';

export interface MaterialSpec {
  id: MaterialId;
  name: string;
  symbol: string;
  specificHeat: number; // J / (g * °C)
  baseTint: number;
  spriteKey: 'ingot_raw' | 'water_flask';
  description: string;
}

export type ChallengeMode = 'identify' | 'thermal_bath';

export interface ChallengeConfig {
  id: number;
  title: string;
  mode: ChallengeMode;
  subtitle: string;
  materialId: MaterialId;
  blockMassG: number;
  waterMassG: number;
  waterInitialC: number;
  /** Target equilibrium temp for thermal_bath mode */
  targetTempC?: number;
  /** Allowed tolerance for passing thermal_bath mode */
  toleranceC?: number;
  /** Tight tolerance for 3-star efficiency */
  perfectToleranceC?: number;
}

export type SampleLocation = 'bench' | 'fire' | 'dragging' | 'calorimeter';

export interface CurvePoint {
  t: number; // seconds since drop
  blockC: number;
  waterC: number;
}

export interface LiveTelemetry {
  challengeIndex: number;
  challenge: ChallengeConfig;
  sampleLocation: SampleLocation;
  blockTempC: number;
  blockDropTempC: number | null;
  waterTempC: number;
  waterInitialC: number;
  targetEqTempC: number | null;
  equilibrating: boolean;
  equilibrated: boolean;
  fireHeat: number; // 0..100
  pressure: number; // 0..100
  heatTransferredJ: number;
  deducedC: number | null;
  curve: CurvePoint[];
  scatteredCount: number;
  raccoonActive: boolean;
  mistakes: number;
  starsEarnedTotal: number;
  score: number;
  screen: 'title' | 'playing' | 'result' | 'gameover';
  hintText: string;
  hintAlert: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'result' | 'gameover';
    score: number;
    lives: number;
    challengeIndex: number;
    starsTotal: number;
    blockTempC: number;
    waterTempC: number;
    equilibrated: boolean;
    raccoonActive: boolean;
    scatteredCount: number;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  startChallenge(index: number): void;
  pumpBellows(): void;
  moveSampleToFire(): void;
  dropSampleInCalorimeter(): void;
  spawnRaccoon(): void;
  spraySquirtBottle(): void;
  triggerPressurePop(): void;
  recallSamples(): void;
  submitIdentification(material: MaterialId): void;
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
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}
