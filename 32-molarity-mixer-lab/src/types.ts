export type ReagentId = 'cobalt' | 'emerald' | 'magenta';

export interface ReagentSpec {
  id: ReagentId;
  name: string;
  formula: string;
  hexColor: number;
  cssColor: string;
  lightHex: number;
  darkHex: number;
  bottleKey: string;
  wavelengthNm: number;
}

export const REAGENTS: Record<ReagentId, ReagentSpec> = {
  cobalt: {
    id: 'cobalt',
    name: 'Cobalt Blue',
    formula: 'CoCl₂(aq)',
    hexColor: 0x1e6bff,
    cssColor: '#1e6bff',
    lightHex: 0x82b4ff,
    darkHex: 0x0b3ba8,
    bottleKey: 'bottle_cobalt',
    wavelengthNm: 510,
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Green',
    formula: 'NiSO₄(aq)',
    hexColor: 0x10b981,
    cssColor: '#10b981',
    lightHex: 0x6ee7b7,
    darkHex: 0x047857,
    bottleKey: 'bottle_emerald',
    wavelengthNm: 394,
  },
  magenta: {
    id: 'magenta',
    name: 'Magenta',
    formula: 'KMnO₄(aq)',
    hexColor: 0xe11d8f,
    cssColor: '#e11d8f',
    lightHex: 0xf9a8d4,
    darkHex: 0x9d174d,
    bottleKey: 'bottle_magenta',
    wavelengthNm: 525,
  },
};

export const REAGENT_LIST: ReagentId[] = ['cobalt', 'emerald', 'magenta'];

export interface LabOrder {
  orderNumber: number;
  batchCode: string;
  batchType: 'IV DRIP' | 'DYE BATH';
  reagent: ReagentId;
  /** Stock bottle molarity M1 (mol/L) */
  stockMolarity: number;
  /** Stock molarities shown on all 3 bottles for this order */
  bottleMolarities: Record<ReagentId, number>;
  /** Target molarity M2 (mol/L) */
  targetMolarity: number;
  /** Target final volume V2 (mL) */
  targetVolumeMl: number;
  /** Exact stock volume required V1 = (M2 * V2) / M1 (mL) */
  requiredStockMl: number;
  /** Relative tolerance fraction (e.g. 0.05 = +-5%) */
  tolerancePct: number;
  /** Whether volatile fizz pressure hazard can trigger on this order */
  volatileFizz: boolean;
  /** Whether power surges can trigger on this order */
  powerSurgeEnabled: boolean;
}

export type BatchVerdict =
  | 'EXACT_MATCH'
  | 'OVER_DILUTED'
  | 'TOXIC_CONCENTRATED'
  | 'WRONG_REAGENT'
  | 'VOLUME_SHORT'
  | 'VOLUME_OVERFILL';

export interface BatchEvaluation {
  verdict: BatchVerdict;
  passed: boolean;
  label: string;
  detail: string;
  measuredMolarity: number;
  targetMolarity: number;
  measuredVolumeMl: number;
  targetVolumeMl: number;
  accuracyPct: number;
  pointsAwarded: number;
  mentalMathBonus: number;
}

export interface ShiftSummaryData {
  mode: 'shift' | 'endless';
  score: number;
  ordersCompleted: number;
  ordersTotal: number;
  exactMatches: number;
  avgAccuracyPct: number;
  efficiencyPct: number;
  reagentWastedMl: number;
  bestScore: number;
  grade: 'S' | 'A' | 'B' | 'C';
}

export interface SaveData {
  schemaVersion: number;
  bestShiftScore: number;
  bestEndlessScore: number;
  totalBatchesPrepared: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  mode: 'shift' | 'endless';
  score: number;
  lives: number;
  orderIndex: number;
  ordersTotal: number;
  efficiencyPct: number;
  selectedReagent: ReagentId;
  pipetteMl: number;
  flaskStockMl: number;
  flaskWaterMl: number;
  flaskTotalMl: number;
  targetVolumeMl: number;
  targetMolarity: number;
  requiredStockMl: number;
  currentMolarity: number;
  pressure: number;
  fizzActive: boolean;
  powerOut: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift?(mode?: 'shift' | 'endless'): void;
  triggerFizz?(): void;
  triggerSurge?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get: <T>(key: string, defaultValue?: T) => Promise<T>;
        set: (key: string, value: unknown) => Promise<void>;
        delete: (key: string) => Promise<void>;
        onAutoSave?: (
          callback: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
