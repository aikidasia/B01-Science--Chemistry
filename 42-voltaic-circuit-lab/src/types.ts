export type MetalId = 'Mg' | 'Zn' | 'Fe' | 'Cu' | 'Ag';

export type SlotSide = 'anode' | 'cathode';

export interface MetalSpec {
  id: MetalId;
  name: string;
  ionFormula: string;
  solutionFormula: string;
  e0: number; // Standard reduction potential in Volts
  stripColor: number;
  stripHighlight: number;
  stripDark: number;
  solutionColor: number;
  solutionAlpha: number;
  ionColor: number;
  oxidationHalf: string;
  reductionHalf: string;
  fieldNote: string;
}

export interface OutpostLevel {
  id: number;
  code: string;
  name: string;
  equipmentLabel: string;
  targetVoltage: number;
  tolerance: number;
  loadDuration: number; // seconds at 100% flow efficiency
  heatRate: number; // degrees C per second while running
  requiresOverclock: boolean;
  description: string;
  hint: string;
}

export type CircuitStatus =
  | 'incomplete'
  | 'running'
  | 'locked_reverse'
  | 'locked_mismatch'
  | 'locked_overheat'
  | 'powered';

export interface SaveData {
  schemaVersion: number;
  unlockedNotes: MetalId[];
  completedLevels: number[];
  overclockUnlocked: boolean;
  muted: boolean;
  bestScore: number;
  currentLevelIndex: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  levelIndex: number;
  levelName: string;
  targetVoltage: number;
  measuredVoltage: number | null;
  anode: MetalId | null;
  cathode: MetalId | null;
  saltBridgeConnected: boolean;
  overclockUnlocked: boolean;
  overclockActive: boolean;
  status: CircuitStatus;
  chargeProgress: number;
  temperature: number;
  notesCollected: number;
  completedLevels: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  placeElectrode?: (side: SlotSide, metal: MetalId) => void;
  toggleSaltBridge?: () => void;
  pulseFan?: () => void;
  toggleOverclock?: () => void;
  startGame?: () => void;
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
          callback: (
            reason: string,
          ) =>
            | Record<string, unknown>
            | unknown
            | void
            | Promise<Record<string, unknown> | unknown | void>,
          options?: { intervalMs?: number; key?: string },
        ): () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
