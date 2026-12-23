export type PhaseState = 'SOLID' | 'LIQUID' | 'GAS';

export type GameScreen = 'title' | 'playing' | 'chamber_clear' | 'victory';

export interface Vec2 {
  x: number;
  y: number;
}

export interface AtomParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  localHeat: number; // Extra temporary heat from thermal vents (0..100)
  trail: Vec2[];
  bondCount: number;
  latticeSupported: boolean;
  captured: boolean;
  captureT: number;
}

export interface LatticeBond {
  a: number;
  b: number;
  strength: number; // 0..1
}

export interface WallRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PressureGate {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  energy: number;
  maxEnergy: number;
  broken: boolean;
  hitFlash: number;
  breakAnim: number;
}

export interface ChasmZone {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  repelFlash: number;
}

export interface LatticeSwitch {
  id: string;
  x: number;
  y: number;
  radius: number;
  charge: number; // 0..1
  locked: boolean;
  unlocksLaserId: string;
}

export interface LaserLock {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  open: boolean;
  openAnim: number;
}

export interface ThermalVent {
  id: string;
  x: number;
  y: number;
  radius: number;
  blastRadius: number;
  period: number;
  phaseOffset: number;
  timer: number;
  state: 'idle' | 'warning' | 'burst';
  stateProgress: number; // 0..1 within current state
}

export interface ExitPrism {
  x: number;
  y: number;
  radius: number;
  targetCount: number;
  capturedCount: number;
}

export interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export interface RainbowRay {
  angle: number;
  color: number;
  width: number;
  length: number;
  speed: number;
  alpha: number;
}

export interface ChamberConfig {
  index: number;
  name: string;
  subtitle: string;
  hint: string;
  atomCount: number;
  targetCapture: number;
  initialTemp: number;
  initialPiston: number;
  pistonMaxX: number;
  spawnCenter: Vec2;
  droneStart: Vec2;
  walls: WallRect[];
  gates: Array<{
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    maxEnergy: number;
  }>;
  chasms: Array<{
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
  }>;
  switches: Array<{
    id: string;
    x: number;
    y: number;
    radius: number;
    unlocksLaserId: string;
  }>;
  lasers: Array<{
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
  }>;
  vents: Array<{
    id: string;
    x: number;
    y: number;
    radius: number;
    blastRadius: number;
    period: number;
    phaseOffset: number;
  }>;
  exit: {
    x: number;
    y: number;
    radius: number;
  };
}

export interface SaveData {
  highestChamber: number;
  bestScore: number;
  muted: boolean;
}

export interface GameHandleState {
  screen: GameScreen;
  score: number;
  lives: number;
  chamber: number;
  totalChambers: number;
  temperature: number;
  kelvin: number;
  piston: number;
  volumePercent: number;
  pressureKpa: number;
  phase: PhaseState;
  captured: number;
  targetCapture: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setTemperature(value: number): void;
  setPiston(value: number): void;
  loadChamber(index: number): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        getItem?(key: string): Promise<string | null>;
        setItem?(key: string, value: string): Promise<void>;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
