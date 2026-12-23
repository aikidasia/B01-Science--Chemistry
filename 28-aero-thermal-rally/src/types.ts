export type GameScreen = 'title' | 'playing' | 'gameover';

export type FailureReason = 'none' | 'rupture' | 'collision' | 'fuel' | 'victory';

export interface GasPhysicsState {
  // Position & velocity in world coordinates (y: 0 top .. 720 bottom)
  x: number;
  y: number;
  vx: number;
  vy: number;

  // Charles's Law: V1 / T1 = V2 / T2 (envelope)
  tempEnvK: number;      // Envelope gas temperature in Kelvin
  volumeM3: number;      // Envelope volume in m^3

  // Gay-Lussac's Law: P1 / T1 = P2 / T2 (rigid reserve canister)
  tempTankK: number;     // Reserve canister temperature in Kelvin
  pressureKPa: number;   // Reserve canister internal pressure in kPa

  // Environment at current position
  ambientTempK: number;
  inColdFront: boolean;
  downdraftForce: number;
  windX: number;         // Horizontal alpine gale (+ tailwind, - headwind)

  // Resources & upgrades
  fuel: number;          // 0..100
  valveTier: number;     // 1..4 (Mk.I .. Mk.IV)
  burnerOn: boolean;
  venting: boolean;
  trimInput: number;     // -1, 0, +1
}

export interface ControlInputs {
  burner: boolean;
  vent: boolean;
  trim: number; // -1 left, 0 neutral, +1 right
}

export interface ObstacleDef {
  id: string;
  kind: 'peak' | 'arch';
  x: number;
  width: number;
  height: number;
}

export interface ZoneDef {
  id: string;
  kind: 'cold_front' | 'gale';
  xStart: number;
  xEnd: number;
  label: string;
  ambientTempK?: number;
  downdraft?: number;
  windX?: number;
}

export interface PickupDef {
  id: string;
  kind: 'fuel' | 'valve';
  x: number;
  y: number;
  collected?: boolean;
  tier?: number;
}

export interface CheckpointDef {
  id: string;
  index: number;
  x: number;
  y: number;
  legName: string;
  passed?: boolean;
}

export interface CourseData {
  totalDistanceM: number;
  pixelsPerMeter: number;
  finishX: number;
  worldHeight: number;
  obstacles: ObstacleDef[];
  zones: ZoneDef[];
  pickups: PickupDef[];
  checkpoints: CheckpointDef[];
}

export interface RunResult {
  reason: FailureReason;
  victory: boolean;
  distanceM: number;
  totalDistanceM: number;
  elapsedSec: number;
  score: number;
  checkpointsPassed: number;
  totalCheckpoints: number;
  valveTier: number;
  peakTempK: number;
  peakVolumeM3: number;
  peakPressureKPa: number;
  minTempK: number;
  stars: number;
}

export interface SavedProgress {
  bestScore: number;
  bestTimeSec: number | null;
  victories: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    distanceM: number;
    fuel: number;
    tempEnvK: number;
    volumeM3: number;
    pressureKPa: number;
    valveTier: number;
    paused: boolean;
    player: { x: number; y: number; vx: number; vy: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setInputs?(inputs: Partial<ControlInputs>): void;
  startRun?(): void;
  restart?(): void;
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
          callback: (reason: string) => unknown,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
