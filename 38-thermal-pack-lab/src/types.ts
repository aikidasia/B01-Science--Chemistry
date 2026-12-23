export type ReactionType = 'endothermic' | 'exothermic';

export type ActivatorId = 'water' | 'oxygen' | 'click_disc';

export type PouchMaterialId = 'vinyl' | 'tpu' | 'kevlar';

export type ConsoleButtonId = 'PURGE' | 'NEUTRALIZE' | 'VENT' | 'RESET';

export type BenchPhase =
  | 'mixing'
  | 'sealed'
  | 'reacting'
  | 'ready_drop'
  | 'dropping'
  | 'leaked'
  | 'evaluated';

export interface ReagentDef {
  id: string;
  name: string;
  shortName: string;
  formula: string;
  type: ReactionType;
  /** Enthalpy change in kJ/mol (+ for endo, - for exo) */
  deltaH: number;
  /** Activation energy barrier in kJ/mol */
  ea: number;
  /** Required activator for full reaction */
  compatibleActivator: ActivatorId;
  /** Temperature shift at 100% fill ratio from 20°C ambient */
  maxDeltaTempC: number;
  /** Base internal pressure generated at 100% fill ratio (PSI) */
  pressureFactor: number;
  /** Visual granule color hex */
  color: number;
  colorCss: string;
  description: string;
}

export interface ActivatorDef {
  id: ActivatorId;
  name: string;
  shortName: string;
  formula: string;
  color: number;
}

export interface PouchMaterialDef {
  id: PouchMaterialId;
  name: string;
  shortName: string;
  maxPressurePsi: number;
  maxDropMeters: number;
  accentColor: number;
  bodyColor: number;
}

export interface EngineeringOrder {
  id: string;
  code: string;
  title: string;
  client: string;
  requiredType: ReactionType;
  targetMinC: number;
  targetMaxC: number;
  dropHeightM: number;
  hint: string;
}

export interface PrototypeConfig {
  reagentId: string;
  activatorId: ActivatorId;
  fillRatio: number; // 0.4, 0.65, 0.85, 1.0
  pouchId: PouchMaterialId;
}

export interface OrderCompletion {
  stars: number;
  grade: string;
  bestTempC: number;
  score: number;
}

export interface LabEvaluation {
  passed: boolean;
  tempPassed: boolean;
  enthalpyPassed: boolean;
  dropPassed: boolean;
  measuredTempC: number;
  deltaH: number;
  stars: number;
  grade: string;
  pointsAwarded: number;
  summary: string;
}

export interface LabSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  phase: BenchPhase;
  activeOrderId: string;
  config: PrototypeConfig;
  thermalCamOn: boolean;
  muted: boolean;
  currentTempC: number;
  peakTempC: number;
  pressurePsi: number;
  reactionProgress: number; // 0..1
  leakActive: boolean;
  leakReason: string;
  leakSequence: ConsoleButtonId[];
  leakStepIndex: number;
  score: number;
  completedOrders: Record<string, OrderCompletion>;
  lastEvaluation: LabEvaluation | null;
  statusMessage: string;
}

export interface SaveData {
  schemaVersion: number;
  score: number;
  completedOrders: Record<string, OrderCompletion>;
  activeOrderId: string;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    player: {
      phase: BenchPhase;
      activeOrderId: string;
      tempC: number;
      pressurePsi: number;
      leakActive: boolean;
      completedCount: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  triggerLeakForTest?(): void;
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
