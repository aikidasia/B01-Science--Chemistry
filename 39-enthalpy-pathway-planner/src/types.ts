export interface SpeciesTerm {
  /** Canonical species identifier, e.g. "CO2(g)" */
  id: string;
  /** Positive integer stoichiometric coefficient */
  coeff: number;
}

export interface ReactionCardDef {
  id: string;
  code: string;
  title: string;
  reactants: SpeciesTerm[];
  products: SpeciesTerm[];
  /** Standard enthalpy change in kJ */
  deltaH: number;
  /** If true, decays while placed and emits creeping fumes until neutralized */
  volatile?: boolean;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  elevationLabel: string;
  targetReactants: SpeciesTerm[];
  targetProducts: SpeciesTerm[];
  targetDeltaH: number;
  slotCount: number;
  cards: ReactionCardDef[];
  neutralizers: number;
  glyphs: number;
  rivalEnabled: boolean;
  rivalIntervalSec: number;
  hint: string;
}

export interface PlacedCard {
  slotIndex: number;
  cardId: string;
  flipped: boolean;
  multiplier: 1 | 2 | 3;
  /** 0..100; decays if card.volatile && !neutralized */
  stability: number;
  neutralized: boolean;
  shielded: boolean;
  sabotaged: boolean;
}

export interface SabotageTarget {
  slotIndex: number;
  remainingSec: number;
  totalSec: number;
}

export interface CancelledSpecies {
  id: string;
  amount: number;
}

export interface NetTally {
  reactants: SpeciesTerm[];
  products: SpeciesTerm[];
  cancelled: CancelledSpecies[];
  totalCancelledMoles: number;
  netDeltaH: number;
  matchesTarget: boolean;
}

export type UtilityKind = 'neutralizer' | 'glyph';

export type DragSelection =
  | { kind: 'reaction'; cardId: string }
  | { kind: 'utility'; utility: UtilityKind };

export type ScreenState = 'title' | 'playing' | 'level_complete' | 'gameover';

export interface SaveData {
  completedLevels: number[];
  bestScores: Record<number, number>;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    levelIndex: number;
    levelName: string;
    multiplier: number;
    placedCount: number;
    netDeltaH: number;
    targetDeltaH: number;
    matchesTarget: boolean;
    activeFumes: number;
    sabotagedSlots: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(levelIndex?: number): void;
  loadLevel(levelIndex: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get?: (key: string) => Promise<unknown>;
        set?: (key: string, value: unknown) => Promise<void>;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
