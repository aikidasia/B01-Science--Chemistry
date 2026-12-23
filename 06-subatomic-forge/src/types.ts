export type ParticleType = 'proton' | 'neutron' | 'electron';

export type ScreenName = 'title' | 'playing' | 'gameover';

export interface ElementInfo {
  z: number;
  symbol: string;
  name: string;
  typicalN: number;
  minStableN: number;
  maxStableN: number;
}

export interface AtomTarget {
  id: string;
  name: string;
  symbol: string;
  z: number; // required protons
  n: number; // required neutrons
  e: number; // required electrons (neutral atom = z)
  mass: number; // z + n
  subtitle: string;
  timeBudget: number; // base seconds before full drain if stable
}

export interface AtomAnalysis {
  p: number;
  n: number;
  e: number;
  symbol: string;
  elementName: string;
  massNumber: number;
  netCharge: number;
  chargeText: string;
  isRadioactive: boolean;
  isIon: boolean;
  isProtonMatch: boolean;
  isNeutronMatch: boolean;
  isElectronMatch: boolean;
  isExactMatch: boolean;
  statusText: string;
  statusColor: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestStage: number;
  muted: boolean;
  showHints: boolean;
}

export interface GameStateSnapshot {
  screen: ScreenName;
  score: number;
  highScore: number;
  lives: number;
  stage: number;
  totalStages: number;
  stability: number;
  streak: number;
  victory: boolean;
  target: {
    name: string;
    symbol: string;
    p: number;
    n: number;
    e: number;
    mass: number;
  } | null;
  current: {
    p: number;
    n: number;
    e: number;
    symbol: string;
    mass: number;
    charge: number;
    isRadioactive: boolean;
  };
  player: {
    x: number;
    y: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  addParticle(type: ParticleType): void;
  purgeAll(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave(
          callback: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
