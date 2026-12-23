export type ScreenState = 'title' | 'playing' | 'upgrade' | 'gameover' | 'victory';

export type FailReason = 'explosion' | 'deadline' | null;

export type UpgradeId =
  | 'precisionDials'
  | 'reinforcedChamber'
  | 'autoCrusher'
  | 'catalystMatrix'
  | 'impurityScanner';

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  desc: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
}

export type UpgradeLevels = Record<UpgradeId, number>;

export interface RoundConfig {
  round: number;
  name: string;
  targetYield: number;
  durationSec: number;
  baseEa: number;           // Base activation energy threshold (speed units)
  initialSolids: number;    // Starting large solid chunks
  solidRespawnSec: number;  // Interval to drop fresh solid chunks
  impurityIntervalSec: number;
  maxImpurities: number;
  heatRateScale: number;    // Multiplier on chamber heat buildup
  brief: string;
}

export interface ChamberControls {
  temperature: number;   // 0..100 (maps to 200K..800K)
  concentration: number; // 15..100
  catalyst: number;      // 0..100
}

export interface TelemetrySnapshot {
  screen: ScreenState;
  round: number;
  totalRounds: number;
  roundName: string;
  yieldCount: number;
  targetYield: number;
  timeLeft: number;
  durationSec: number;
  heat: number;              // 0..100
  avgKE: number;             // 0..100 normalized for Ea meter
  eaThreshold: number;       // 0..100 normalized for Ea meter
  multiplier: number;        // 1.0 or 2.0
  multiplierTimeLeft: number;
  solidChunksCount: number;
  impuritiesCount: number;
  credits: number;
  score: number;
  effectiveCollisions: number;
  ineffectiveCollisions: number;
  impuritiesZapped: number;
  failReason: FailReason;
  controls: ChamberControls;
  upgrades: UpgradeLevels;
  muted: boolean;
  paused: boolean;
  lastRoundBonus: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    round: number;
    yieldCount: number;
    targetYield: number;
    heat: number;
    timeLeft: number;
    credits: number;
    multiplier: number;
    impuritiesCount: number;
    solidChunksCount: number;
    player: {
      temperature: number;
      concentration: number;
      catalyst: number;
    };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  crushSolids(): void;
  zapImpurity(): boolean;
  setControls(partial: Partial<ChamberControls>): void;
  buyUpgrade(id: UpgradeId): boolean;
  nextRound(): void;
  retryRound(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}
