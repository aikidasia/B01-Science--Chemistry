export type GameScreen = 'title' | 'playing' | 'analyze' | 'result' | 'gameover';

export type AcidType = 'strong' | 'weak';

export interface ShipmentConfig {
  id: number;
  code: string;
  acidFormula: string;
  acidName: string;
  acidType: AcidType;
  pKa?: number;
  acidVolumeMl: number; // V_a
  baseMolarity: number; // M_b (standardized NaOH)
  trueMolarity: number; // M_a (unknown to player)
  equivalenceMl: number; // V_eq = (M_a * V_a) / M_b
  draftFrequency: number; // 0 = none, higher = more frequent stray lab drafts
  hint: string;
}

export interface PhPoint {
  vMl: number;
  ph: number;
}

export interface FallingDrop {
  x: number;
  y: number;
  vy: number;
  radius: number;
  volumeMl: number;
  wobbleX: number;
}

export interface PinkPlume {
  x: number; // normalized -1..1 inside liquid
  y: number; // normalized 0..1 from surface down
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
  angle: number;
}

export interface SwirlRipple {
  phase: number;
  amplitude: number;
  life: number;
  maxLife: number;
}

export interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  rotation: number;
  vRot: number;
  kind: 'star' | 'dot' | 'ring';
}

export interface DraftStreak {
  x: number;
  y: number;
  length: number;
  speed: number;
  alpha: number;
}

export interface MolarityChoice {
  value: number;
  label: string;
  isCorrect: boolean;
}

export interface ShipmentResult {
  shipment: ShipmentConfig;
  measuredVolumeMl: number;
  equivalenceMl: number;
  dropError: number; // signed drops (positive = overshoot)
  absDropError: number;
  measuredMolarity: number;
  trueMolarity: number;
  selectedMolarity: number;
  calculationCorrect: boolean;
  overshotMagenta: boolean;
  stars: 1 | 2 | 3;
  pointsEarned: number;
  verdictTitle: string;
  verdictDetail: string;
}

export interface SaveData {
  schemaVersion: number;
  bestStars: Record<number, number>;
  highScore: number;
  muted: boolean;
  highestUnlocked: number;
}

export interface GameHandleState {
  screen: GameScreen;
  score: number;
  lives: number;
  shipmentIndex: number;
  shipmentCode: string;
  volumeAddedMl: number;
  equivalenceMl: number;
  currentPh: number;
  valveOpen: number;
  draftActive: boolean;
  shieldActive: boolean;
  starsEarned: number;
  totalStars: number;
  player: {
    valve: number;
    swirlEnergy: number;
    shieldTimer: number;
  };
  [key: string]: unknown;
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLab?: () => void;
  addSingleDrop?: () => void;
  lockEndpoint?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          callback: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
