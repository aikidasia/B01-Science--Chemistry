export type ContaminantId = 'iron' | 'pebbles' | 'sand' | 'salt';

export type ToolId = 'magnet' | 'sieve' | 'filter' | 'burner';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface ToolDefinition {
  id: ToolId;
  keyNum: number;
  label: string;
  shortLabel: string;
  target: ContaminantId;
  textureKey: string;
  actionVerb: string;
  accentColor: number;
  accentHex: string;
}

export interface ContaminantMeta {
  id: ContaminantId;
  label: string;
  shortLabel: string;
  color: number;
  hex: string;
  textHex: string;
}

export interface JarOrder {
  id: number;
  name: string;
  contaminants: ContaminantId[];
  remaining: ContaminantId[];
  hadMistake: boolean;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestCrystals: number;
  totalJarsPurified: number;
  muted: boolean;
}

export interface GamePublicState {
  screen: GameScreen;
  score: number;
  lives: number;
  crystals: number;
  jarsCompleted: number;
  streak: number;
  bestStreak: number;
  timeLeft: number;
  burnerHeat: number;
  draftActive: boolean;
  muted: boolean;
  highScore: number;
  currentJar: {
    name: string;
    remaining: ContaminantId[];
  } | null;
  player: {
    pose: 'idle' | 'happy' | 'sooty' | 'working';
  };
}

export interface GameHandle {
  state: GamePublicState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  routeToTool(toolId: ToolId): { ok: boolean; reason: string };
  relightBurner(): boolean;
  triggerDraft(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        clear(): Promise<void>;
        keys(): Promise<string[]>;
        onAutoSave(
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls?: (controls: unknown) => void;
      };
    };
  }
}
