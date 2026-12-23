export type SoluteId = 'sucrose' | 'kno3' | 'nacl';

export type SolutionState =
  | 'empty'
  | 'unsaturated'
  | 'saturated'
  | 'supersaturated'
  | 'crashed';

export type OrderTargetState = 'unsaturated' | 'saturated' | 'supersaturated';

export interface SoluteDef {
  id: SoluteId;
  name: string;
  formula: string;
  shortName: string;
  colorHex: string;
  colorInt: number;
  jarFrame: number;
  curveFn: (tempC: number) => number;
}

export interface BeakerState {
  id: number;
  soluteId: SoluteId | null;
  tempC: number;           // 0..100 °C
  addedGrams: number;      // 0..200 g per 100g H2O
  dissolvedGrams: number;  // 0..200 g currently dissolved
  precipitateGrams: number;// solid crystals at bottom
  state: SolutionState;
  stirVelocity: number;    // 0..1 visual + dissolving boost
  equilibriumTimer: number;// seconds held in equilibrium
  equilibriumActive: boolean;
  justHitEquilibrium: boolean;
  justCrashed: boolean;
  crashFlashTimer: number;
  thermalMode: 'idle' | 'heat' | 'slow_cool' | 'fast_cool';
}

export interface CustomerOrder {
  id: string;
  drinkName: string;
  soluteId: SoluteId;
  targetState: OrderTargetState;
  targetTempC: number;
  tempToleranceC: number;
  basePay: number;
  tipBonus: number;
}

export interface CustomerSlot {
  slotIndex: number;
  occupied: boolean;
  isVip: boolean;
  portraitFrame: number; // 0..3
  customerName: string;
  order: CustomerOrder | null;
  patience: number;      // 0..1
  maxPatienceSec: number;
  hasSpill: boolean;
  spillScrubsLeft: number;
  arrivalAnim: number;   // 0..1
  mood: 'happy' | 'waiting' | 'impatient' | 'leaving';
}

export type UpgradeId = 'autoStirrer' | 'precisionBurner' | 'secondStation' | 'polishCloth';

export interface UpgradeState {
  autoStirrer: boolean;
  precisionBurner: boolean;
  secondStation: boolean;
  polishCloth: boolean;
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  cost: number;
  description: string;
  badge: string;
}

export interface ShiftSummary {
  shift: number;
  ordersServed: number;
  vipsServed: number;
  spillsCreated: number;
  spillsCleaned: number;
  coinsEarned: number;
  totalCoins: number;
}

export interface SaveData {
  schemaVersion: number;
  bestScore: number;
  shift: number;
  coins: number;
  upgrades: UpgradeState;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'shop' | 'gameover';
    score: number;
    coins: number;
    shift: number;
    timeLeft: number;
    served: number;
    activeBeaker: {
      soluteId: SoluteId | null;
      tempC: number;
      addedGrams: number;
      dissolvedGrams: number;
      state: SolutionState;
      equilibriumActive: boolean;
    } | null;
    customersWaiting: number;
    spillsActive: number;
    lives: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setShiftTime?(seconds: number): void;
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
          cb: () => Record<string, unknown>,
          opts?: { intervalMs?: number }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (cfg: unknown) => void;
      };
    };
  }
}
