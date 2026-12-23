export type GameScreen = 'title' | 'playing' | 'gameover';

export type GeometryId =
  | 'none'
  | 'single'
  | 'linear'
  | 'trigonal_planar'
  | 'tetrahedral'
  | 'trigonal_pyramidal'
  | 'bent_1lp'
  | 'bent_2lp';

export interface LevelConfig {
  id: number;
  name: string;
  formula: string;
  geometryId: GeometryId;
  targetBonds: number;
  targetLonePairs: number;
  targetAngleDeg: number;
  /** Gate Euler orientation in degrees (X, Y, Z) */
  gateEulerDeg: [number, number, number];
  /** Initial molecule starting counts */
  startBonds: number;
  startLonePairs: number;
  /** Gate approach speed in world units/sec */
  gateSpeed: number;
  /** Accent color hex for the central atom on this stage */
  centralColor: number;
  hint: string;
}

export interface AlignmentResult {
  maxErrorDeg: number;
  avgErrorDeg: number;
  alignment01: number;
  geometryMatches: boolean;
  isAligned: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  stageIndex: number;
  totalStages: number;
  flawlessCount: number;
  flawlessEligible: boolean;
  bonds: number;
  lonePairs: number;
  currentGeometry: string;
  currentAngleDeg: number;
  targetGeometry: string;
  targetAngleDeg: number;
  gateZ: number;
  alignment01: number;
  isAligned: boolean;
  shattering: boolean;
  player: { x: number; y: number; z: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  alignCurrentToGate(): void;
  launchGate(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get?: (key: string) => Promise<unknown>;
        set?: (key: string, value: unknown) => Promise<void>;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
