export type GameScreen = 'title' | 'playing' | 'shop' | 'gameover';

export interface UpgradeLevels {
  pump: number;      // Faster air pump & vent flow rate
  hull: number;      // Higher max hull integrity & wider safe tolerance
  oxygen: number;    // Longer oxygen timer
  thruster: number;  // Stronger horizontal & vertical thrusters
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  credits: number;
  round: number;
  upgrades: UpgradeLevels;
  muted: boolean;
}

export type BladderZone = 'crush' | 'low_warn' | 'safe' | 'high_warn' | 'rupture';

export interface SubPhysicsState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facingRight: boolean;
  depthMeters: number;
  pressureAtm: number;     // P_ext = 1 + depth / 10
  gasAmount: number;       // n = P * V (atm * L)
  volumeLiters: number;    // V = n / P_ext (plus thermal plume expansion)
  refPressure: number;     // P1 for live P1V1 = P2V2 display
  refVolume: number;       // V1 for live P1V1 = P2V2 display
  hull: number;
  maxHull: number;
  oxygen: number;
  maxOxygen: number;
  zone: BladderZone;
  inThermalPlume: boolean;
  thermalHeat: number;     // 0..1 temporary thermal expansion factor
  pumping: boolean;
  venting: boolean;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  pump: boolean;
  vent: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    round: number;
    credits: number;
    cargoValue: number;
    mineralsCollected: number;
    maxDepth: number;
    player: {
      x: number;
      y: number;
      depthMeters: number;
      pressureAtm: number;
      volumeLiters: number;
      gasAmount: number;
      hull: number;
      oxygen: number;
      zone: BladderZone;
      inThermalPlume: boolean;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startDive(): void;
  openShop(): void;
  restart(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T>(key: string, defaultValue: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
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
