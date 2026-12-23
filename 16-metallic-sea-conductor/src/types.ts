export type BaseMetal = 'Cu' | 'Fe';
export type ImpurityKind = 'Sn' | 'Zn' | 'Ni' | 'C';
export type AtomKind = BaseMetal | ImpurityKind;
export type SiteType = 'substitutional' | 'interstitial';
export type GameMode = 'orders' | 'sandbox';
export type ScreenState = 'title' | 'playing' | 'gameover';

export interface AtomDefinition {
  symbol: AtomKind;
  name: string;
  siteType: SiteType | 'base';
  radiusRatio: number;
  fillHex: number;
  rimHex: number;
  textHex: string;
  cssColor: string;
  description: string;
}

export interface AlloyEntry {
  id: string;
  name: string;
  formula: string;
  baseMetal: BaseMetal;
  summary: string;
  chemistryNote: string;
  targetStrengthLabel: string;
  targetConductivityLabel: string;
}

export interface ForgeOrder {
  id: number;
  title: string;
  baseMetal: BaseMetal;
  minStrength: number;
  minConductivity: number;
  maxBrittleness: number;
  hint: string;
  preferredAlloyId?: string;
}

export interface LatticeSite {
  id: string;
  row: number;
  col: number;
  siteType: SiteType;
  atom: AtomKind | null; // null on interstitial = empty; on substitutional = baseMetal
  offsetX: number;
  offsetY: number;
  jitterX: number;
  jitterY: number;
}

export interface LatticeEvaluation {
  strength: number;
  conductivity: number;
  brittleness: number;
  isBrittleFail: boolean;
  identifiedAlloy: AlloyEntry | null;
  counts: Record<ImpurityKind, number>;
  slipLockRatio: number;
}

export interface StrikeResult {
  passed: boolean;
  reason: string;
  evaluation: LatticeEvaluation;
  reputationDelta: number;
  powerDelta: number;
  newlyUnlockedAlloy: AlloyEntry | null;
}

export interface GameRuntimeState {
  screen: ScreenState;
  mode: GameMode;
  score: number;
  highScore: number;
  lives: number;
  power: number;
  streak: number;
  bestStreak: number;
  forgedCount: number;
  orderIndex: number;
  baseMetal: BaseMetal;
  selectedImpurity: ImpurityKind;
  unlockedCodex: string[];
  brownoutActive: boolean;
  clampProgress: number;
  muted: boolean;
  player: {
    x: number;
    y: number;
    tongsHolding: ImpurityKind | null;
  };
  evaluation: LatticeEvaluation;
}

export interface GameHandle {
  state: GameRuntimeState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startOrders(): void;
  startSandbox(): void;
  triggerStrike(): void;
  triggerClamp(): void;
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
