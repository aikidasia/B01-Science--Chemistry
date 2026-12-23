export type GameScreen = 'title' | 'playing' | 'phase_clear' | 'victory' | 'gameover';

export interface MoleculeSpec {
  id: string;
  formula: string;
  name: string;
  coeff: number;
  color: number;
  hex: string;
  atomCount: number;
  radius: number;
}

export interface PhaseConfig {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  equationDisplay: string;
  enthalpyType: 'exothermic' | 'endothermic';
  deltaHText: string;
  reactant1: MoleculeSpec;
  reactant2: MoleculeSpec;
  product: MoleculeSpec;
  reactantGasMoles: number;
  productGasMoles: number;
  targetYieldPct: number;
  shiftDurationSec: number;
  /** Baseline temperature in °C where K_eq = 1.0 */
  neutralTempC: number;
  /** Starting temperature in °C */
  startTempC: number;
  /** Starting pressure in atm */
  startPressureAtm: number;
  /** Leak interval in seconds */
  leakIntervalSec: number;
  /** Concise strategist hint for this phase */
  hint: string;
}

export interface PipeLeak {
  id: number;
  pipe: 'top' | 'bottom';
  /** Normalized horizontal position along the pipe [0.15..0.85] */
  normX: number;
  severity: number; // 0..1
  ageSec: number;
  sealed: boolean;
}

export interface ReactorSnapshot {
  screen: GameScreen;
  phaseIndex: number;
  phaseTitle: string;
  score: number;
  highScore: number;
  lives: number;
  containmentPct: number;
  timeRemainingSec: number;
  r1Conc: number;
  r2Conc: number;
  prodConc: number;
  yieldPct: number;
  targetYieldPct: number;
  batchProgressPct: number;
  yieldBonusCount: number;
  pressureAtm: number;
  tempC: number;
  catalystActive: boolean;
  rateFwd: number;
  rateRev: number;
  seesawAngle: number; // radians, positive tilts right (forward favored)
  isOptimalYield: boolean;
  activeLeaks: number;
  calloutText: string;
  calloutType: 'info' | 'good' | 'warn' | 'catalyst';
  player: {
    x: number;
    y: number;
    catalystActive: boolean;
    pressureAtm: number;
    tempC: number;
  };
}

export interface GameHandle {
  state: ReactorSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  nextPhase(): void;
  restartGame(): void;
  spikeReactant(which: 1 | 2): void;
  extractProduct(): void;
  setPressure(atm: number): void;
  setTemperature(tempC: number): void;
  toggleCatalyst(): void;
  sealActiveLeak(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get?: (key: string) => Promise<string | null>;
        set?: (key: string, value: string) => Promise<void>;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
