export type IonKind = 'cation' | 'anion';

export interface IonDef {
  id: string;
  symbol: string;
  name: string;
  charge: number; // +1, +2, +3, -1, -2, -3
  chargeLabel: string; // "+", "2+", "3+", "-", "2-", "3-"
  kind: IonKind;
  tint: number;
}

export interface MineralExhibit {
  id: string;
  mineralName: string;
  compoundName: string;
  cationId: string;
  anionId: string;
  formulaPlain: string; // e.g. "Al2O3"
  formulaDisplay: string; // e.g. "Al₂O₃"
  fact: string;
  cost: number;
  sheetKey: 'mineral_gems_1' | 'mineral_gems_2';
  sheetUrl: string;
  frameIndex: number; // 0..3
  accentHex: string;
}

export interface CompoundOrder {
  cationId: string;
  anionId: string;
  compoundName: string;
  formulaDisplay: string;
  formulaPlain: string;
  bonusGems: number;
  mineralId?: string;
}

export interface SaveState {
  schemaVersion: number;
  gems: number;
  highScore: number;
  unlockedExhibits: string[];
  synthesizedFormulas: string[];
  muted: boolean;
}

export interface GameHandleState {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  gems: number;
  streak: number;
  netCharge: number;
  padCount: number;
  unlockedCount: number;
  galleryOpen: boolean;
  targetFormula: string;
  lives: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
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
        onAutoSave?(
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
