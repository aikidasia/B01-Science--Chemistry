export type ReactantId = 'bread' | 'cheese' | 'tomato' | 'active' | 'binder' | 'coat';
export type ProductKind = 'sandwich' | 'tablet';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type ShiftPhase =
  | 'predict'     // Player inspects stock & recipe on tablet, predicts limiting reactant + yield
  | 'running'     // Conveyor belts & robotic arms assemble batches in real time
  | 'halted'      // Limiting reactant hit 0 -> flashing red lights, buzzer, giant glowing '?'
  | 'recycling'   // Player clicks excess piles on factory floor to recycle -> triggers Energy Surge
  | 'summary';    // Shift report & Next Shift CTA

export interface ReactantSpec {
  id: ReactantId;
  name: string;
  formula: string;
  spriteKey: string;
  color: string;
  coeff: number;
  startStock: number;
}

export interface ShiftConfig {
  shiftNumber: number;
  title: string;
  subtitle: string;
  productKind: ProductKind;
  productName: string;
  productPlural: string;
  productFormula: string;
  productCoeff: number;
  unitPrice: number;
  reactants: [ReactantSpec, ReactantSpec, ReactantSpec];
}

export interface StoichiometrySolution {
  batchesByReactant: Record<ReactantId, number>;
  maxBatches: number;
  limitingId: ReactantId;
  theoreticalYield: number;
  excessByReactant: Record<ReactantId, number>;
  totalExcessUnits: number;
}

export interface PredictionSubmission {
  limitingId: ReactantId;
  predictedYield: number;
}

export interface PredictionOutcome {
  limitingCorrect: boolean;
  yieldCorrect: boolean;
  bonusProfit: number;
  limitingId: ReactantId;
  predictedYield: number;
  actualLimitingId: ReactantId;
  actualYield: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: ShiftPhase;
  shiftIndex: number;
  shiftNumber: number;
  totalShifts: number;
  score: number;
  lives: number;
  producedCount: number;
  theoreticalYield: number;
  limitingId: ReactantId;
  remainingStock: Record<string, number>;
  recycledPiles: string[];
  excessPilesRemaining: number;
  energySurgeActive: boolean;
  predictionsTotal: number;
  predictionsPerfect: number;
  accuracyPercent: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  submitPrediction(limitingId: ReactantId, predictedYield: number): void;
  dismissAlarm(): void;
  recyclePile(id: ReactantId): void;
  nextShift(): void;
  restartGame(): void;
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
