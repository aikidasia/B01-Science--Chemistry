export type GamePhase =
  | 'title'
  | 'fueling'
  | 'countdown'
  | 'ascent'
  | 'bounce'
  | 'docking'
  | 'result';

export type EfficiencyGrade = 'S' | 'A' | 'B' | 'C' | 'D' | 'F';

export interface MissionConfig {
  id: number;
  codeName: string;
  title: string;
  shortTitle: string;
  rocketKey: 'rocket_relay' | 'rocket_cargo' | 'rocket_heavy';
  equationDisplay: string;
  fuelName: string;
  fuelFormula: string;
  fuelMolarMass: number; // g/mol
  fuelCoeff: number;
  oxName: string;
  oxFormula: string;
  oxMolarMass: number; // g/mol
  oxCoeff: number;
  targetBurnKg: number;
  targetFuelKg: number;
  targetOxKg: number;
  maxFuelKg: number;
  maxOxKg: number;
  fuelStep: number;
  oxStep: number;
  fuelBigStep: number;
  oxBigStep: number;
  targetAltitudeKm: number;
  dryMassKg: number;
  /** Asymmetric docking drift in world px/s^2 */
  driftAccelX: number;
  driftAccelY: number;
  /** Docking thruster responsiveness (lower = heavier inertia) */
  rcsAccel: number;
  briefing: string;
}

export interface StoichiometryEval {
  fuelKg: number;
  oxKg: number;
  fuelMoles: number;
  oxMoles: number;
  burnedFuelKg: number;
  burnedOxKg: number;
  totalBurnedKg: number;
  excessFuelKg: number;
  excessOxKg: number;
  excessTotalKg: number;
  limitingReactant: 'none' | 'balanced' | 'fuel' | 'oxidizer';
  idealOxPerFuel: number;
  actualOxPerFuel: number;
  ratioErrorPct: number;
  isBalanced: boolean;
  predictedApoapsisKm: number;
  efficiencyScore: number;
  grade: EfficiencyGrade;
}

export interface MissionRecord {
  completed: boolean;
  bestScore: number;
  bestGrade: EfficiencyGrade | '';
}

export interface SaveData {
  schemaVersion: number;
  records: Record<number, MissionRecord>;
  lastMissionIndex: number;
  muted: boolean;
}

export interface GameHandleState {
  screen: 'title' | 'playing' | 'gameover';
  phase: GamePhase;
  missionIndex: number;
  score: number;
  lives: number;
  fuelKg: number;
  oxKg: number;
  altitudeKm: number;
  velocityMs: number;
  apoapsisKm: number;
  dockDistance: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setFuel(fuelKg: number, oxKg: number): void;
  triggerLaunch(): void;
  selectMission(index: number): void;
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
