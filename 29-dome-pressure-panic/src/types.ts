export type ScreenState = 'title' | 'playing' | 'gameover' | 'victory';

export type WeatherPhase = 'dusk' | 'night' | 'storm' | 'surge';

export type PressureZone = 'low_danger' | 'low_caution' | 'safe' | 'high_caution' | 'high_danger';

export interface CrackEntity {
  id: number;
  /** Normalized angle on dome arch (radians, e.g. PI*1.12 to PI*1.88) */
  angle: number;
  /** Normalized radius fraction on dome (0.78..0.96) */
  radiusFrac: number;
  /** Severity 0.7..1.3 */
  severity: number;
  /** Spore protection 0..1 built up by experimental greenhouse plants */
  sporeCover: number;
  /** Age in seconds */
  age: number;
}

export interface GasSimState {
  screen: ScreenState;
  sol: number;
  maxSols: number;
  solTime: number;
  solDuration: number;
  weather: WeatherPhase;
  weatherLabel: string;

  /** Ideal Gas Law variables: P (kPa), V (m³), n (mol), T (K) */
  pressureKpa: number;
  volumeM3: number;
  volumeIndex: number;
  moles: number;
  tempK: number;
  externalTempK: number;

  heaterOn: boolean;
  injecting: boolean;
  venting: boolean;

  pressureZone: PressureZone;
  hullIntegrity: number; // 0..100
  score: number;
  highScore: number;
  leaksSealed: number;
  failReason: string;
  alertMessage: string;
  alertIsInfo: boolean;
  alertTimer: number;

  cracks: CrackEntity[];
  /** 0 = calm day, 1 = deep night */
  nightFactor: number;
  /** 0 = clear, 1 = full dust storm */
  stormIntensity: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    pressureKpa: number;
    volumeM3: number;
    moles: number;
    tempK: number;
    sol: number;
    cracks: number;
    player: { heaterOn: boolean; volumeIndex: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  restart(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get(key: string): Promise<string | null>;
        set(key: string, value: string): Promise<void>;
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}
