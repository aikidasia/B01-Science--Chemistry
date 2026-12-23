export type MatterState = 'solid' | 'liquid' | 'gas';

export type FlavorId = 'berry' | 'honey' | 'mint' | 'cocoa';

export type DeviceType = 'heat' | 'cryo';

export type ScreenName = 'title' | 'playing' | 'upgrade' | 'gameover';

export type EngineerMood = 'idle' | 'happy' | 'worried' | 'proud';

export interface FlavorDef {
  id: FlavorId;
  name: string;
  tint: number;
  hex: string;
  accentHex: string;
  particleColor: number;
}

export interface RoundConfig {
  round: number;
  ordersTarget: number;
  activeLanes: number[]; // indices into [0=gas, 1=liquid, 2=solid]
  spawnIntervalSec: number;
  beltSpeed: number;
  spurtEnabled: boolean;
  spurtIntervalSec: number;
}

export interface OrderTicket {
  id: number;
  flavor: FlavorId;
  targetState: MatterState;
  rewardScore: number;
  rewardStars: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestRound: number;
  muted: boolean;
}

export interface GameHandleState {
  screen: ScreenName;
  score: number;
  highScore: number;
  lives: number;
  round: number;
  stars: number;
  ordersCompleted: number;
  ordersTarget: number;
  turboFans: boolean;
  superCoils: boolean;
  spurtActive: boolean;
  jammedCount: number;
  player: {
    mood: EngineerMood;
    heatPool: number;
    cryoPool: number;
    placedDevices: number;
  };
  [key: string]: unknown;
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  triggerSpurt?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(cb: () => Record<string, unknown>, opts?: { intervalMs?: number }): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
