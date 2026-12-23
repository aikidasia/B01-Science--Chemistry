export type ScreenState = 'title' | 'playing' | 'gameover';

export interface SynthesisRecipe {
  id: string;
  name: string;
  subtitle: string;
  formula: string;
  isWarmup: boolean;
  unlockCost: number;
  grantReward: number;
  durationSec: number;
  theoreticalGrams: number;
  tempMin: number;
  tempMax: number;
  tempSweetMin: number;
  tempSweetMax: number;
  tempDanger: number;
  stirMin: number;
  stirMax: number;
  stirSweetMin: number;
  stirSweetMax: number;
  pressureMax: number;
  pressureDanger: number;
  exothermicRate: number;
  spikeIntervalSec: number;
  spikeStrength: number;
  liquidColorHex: number;
}

export interface UpgradeLevels {
  autoValve: number;    // 0..3: stabilizes pressure spikes automatically
  condenser: number;    // 0..2: cuts side-reaction loss & cools faster
  microFilter: number;  // 0..2: boosts purification speed & purity recovery
}

export interface SaveData {
  schemaVersion: number;
  grants: number;
  unlockedRecipes: string[];
  upgrades: UpgradeLevels;
  bestYields: Record<string, number>;
  completedRecipes: string[];
  muted: boolean;
}

export type PurificationStageId = 0 | 1 | 2;

export interface PurificationStageState {
  id: PurificationStageId;
  name: string;
  unlockProgress: number; // reaction progress required to unlock cleanly
  completed: boolean;
  active: boolean;
  progress: number;       // 0..1 while running
  cleanBonus: boolean;
}

export interface SimEvent {
  type:
    | 'purity_surge'
    | 'cooling_activated'
    | 'spill'
    | 'side_reaction'
    | 'boilover'
    | 'auto_valve_trigger'
    | 'thermal_spike'
    | 'batch_complete';
  message: string;
  value?: number;
}

export interface SimSnapshot {
  recipeId: string;
  elapsedSec: number;
  remainingSec: number;
  reactionProgress: number; // 0..1
  temperature: number;      // C
  targetTemp: number;       // C (player slider)
  stirRate: number;         // RPM (player slider)
  pressure: number;         // bar
  purity: number;           // 0..100
  theoreticalGrams: number;
  actualGrams: number;
  percentYield: number;     // 0..100
  sideReactionLossG: number;
  spillLossG: number;
  filtrationLossG: number;
  boiloverLossG: number;
  tempInDanger: boolean;
  pressureInDanger: boolean;
  overheated: boolean;
  coolingCooldown: number;
  coolingActiveTimer: number;
  autoValvePulse: number;
  thermalSpikeTimer: number;
  purificationStages: PurificationStageState[];
  finished: boolean;
  grantEarned: number;
  statusMessage: string;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    percentYield: number;
    actualGrams: number;
    theoreticalGrams: number;
    grants: number;
    recipeId: string;
    overheated: boolean;
    remainingSec: number;
    player: {
      targetTemp: number;
      stirRate: number;
      autoValveLevel: number;
    };
  };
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
      };
    };
  }
}
