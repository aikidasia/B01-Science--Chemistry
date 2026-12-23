export type ChemUnit = 'g' | 'mol' | 'particles';

export interface QuantityTerm {
  value: number;
  unit: ChemUnit;
  displayValue: string;
}

export interface TileSpec {
  id: string;
  kind: 'molar_mass' | 'avogadro';
  /** Default top term before any flip */
  top: QuantityTerm;
  /** Default bottom term before any flip */
  bottom: QuantityTerm;
  /** Whether the tile starts flipped when spawned in the tray */
  startFlipped?: boolean;
}

export interface LevelDef {
  id: number;
  title: string;
  subtitle: string;
  substanceFormula: string;
  substanceName: string;
  molarMass: number;
  molarMassDisplay: string;
  startValue: number;
  startUnit: ChemUnit;
  startDisplay: string;
  targetValue: number;
  targetUnit: ChemUnit;
  targetDisplay: string;
  slotCount: number;
  tiles: TileSpec[];
  hint: string;
}

export interface SaveData {
  schemaVersion: number;
  completedLevels: number[];
  currentLevelId: number;
  score: number;
  muted: boolean;
}

export interface RuntimeGameState {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  levelId: number;
  completedLevels: number[];
  phase: 'building' | 'running' | 'derailed' | 'complete';
  player: {
    x: number;
    y: number;
    currentValue: number;
    currentUnit: ChemUnit;
  };
}

export interface GameHandle {
  state: RuntimeGameState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?(levelId?: number): void;
  loadLevel?(levelId: number): void;
  placeTile?(tileIndex: number, slotIndex?: number): boolean;
  flipSlot?(slotIndex: number): boolean;
  launch?(): boolean;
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
