export type GameScreen = 'title' | 'playing' | 'victory' | 'gameover';
export type RegionId = 'valley' | 'delta';
export type ReagentType = 'base' | 'acid' | 'precip';

export interface WaterParams {
  ph: number;          // 0 - 14, target 6.8 - 7.4
  doLevel: number;     // mg/L, 0 - 12, target >= 7.0
  metals: number;      // ppm, 0 - 15, target <= 0.5
  temp: number;        // °C, 14 - 40, target <= 22.0
}

export interface StationConfig {
  id: string;
  name: string;
  region: RegionId;
  x: number;
  y: number;
  flowRate: number;      // m^3/s used in stoichiometric calculations
  downstreamIds: string[];
  initial: WaterParams;
  spillSource?: {
    phBias: number;      // continuous leak direction if active
    metalsRate: number;
    tempRate: number;
    doDrain: number;
  };
}

export interface StationState extends StationConfig {
  params: WaterParams;
  health: number;        // 0 - 100
  stabilized: boolean;
  stabilizeTimer: number; // seconds held in healthy range
  turbines: number;      // 0..2
  hasDam: boolean;
  settledSludge: number; // precipitated heavy metals awaiting dam/settling
  sourceActive: number;  // 1.0 -> decays to 0.05 once treated well
  alertCooldown: number;
}

export interface SupplyInventory {
  base: number;   // NaOH mol
  acid: number;   // H2SO4 mol
  precip: number; // Na2S mol
  kits: number;   // Equipment kits for Turbines & Filtration Dams
}

export interface DosingOutcome {
  quality: 'optimal' | 'underdose' | 'overdose' | 'wrong_reagent';
  requiredDose: number;
  appliedDose: number;
  message: string;
  scoreDelta: number;
}

export interface CrateData {
  id: number;
  x: number;
  y: number;
  drifted: boolean;
  hauling: boolean;
  haulProgress: number;
  contents: Partial<SupplyInventory>;
  label: string;
}

export interface SaveRecord {
  bestScore: number;
  deltaUnlockedEver: boolean;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    watershedHealth: number;
    stabilizedValley: number;
    stabilizedDelta: number;
    deltaUnlocked: boolean;
    activeRegion: RegionId;
    selectedStationId: string | null;
    misplacedCrates: number;
    inventory: SupplyInventory;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectStation(id: string | null): void;
  unlockDeltaDebug(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          callback: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ) => () => void;
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}
