export type GameScreen = 'title' | 'playing' | 'gameover';

export type MetalSymbol =
  | 'K'
  | 'Na'
  | 'Ca'
  | 'Mg'
  | 'Al'
  | 'Zn'
  | 'Fe'
  | 'Sn'
  | 'Pb'
  | 'H'
  | 'Cu'
  | 'Ag'
  | 'Au';

export interface MetalCardDef {
  id: string;
  symbol: MetalSymbol;
  name: string;
  rank: number; // 13 (K) down to 1 (Au)
  charge: 1 | 2 | 3;
  tint: number; // Metallic strip tint
  foilColor: number; // Card border / shimmer accent
  tier: 'alkali' | 'active' | 'transition' | 'noble';
  hint: string;
}

export interface SolutionCardDef {
  id: string;
  formula: string;
  name: string;
  targetSymbol: MetalSymbol;
  targetName: string;
  targetRank: number;
  anionFormula: string;
  anionCharge: 1 | 2;
  liquidTint: number;
  ingotTint: number;
  isAcid?: boolean;
}

export interface BoardSlotState {
  index: number;
  solution: SolutionCardDef | null;
  acidTurns: number; // >0 means slot is corroded and locked for that many turns
  burnerTurns: number; // >0 means Bunsen burner is lit on this slot
}

export interface ReactionResult {
  valid: boolean;
  metal: MetalCardDef;
  solution: SolutionCardDef;
  equation: string;
  scoreGained: number;
  precisionBonus: boolean;
  burnerBoosted: boolean;
  reason: string;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  lives: number; // Turns remaining (Proctor turn limit)
  maxTurns: number;
  turnNumber: number;
  solutionsRemaining: number;
  totalSolutions: number;
  ingotsClaimed: number;
  streak: number;
  validPlays: number;
  invalidPlays: number;
  acidGuardActive: boolean;
  guardCharges: number;
  burnerCharges: number;
  victory: boolean;
  player: {
    handSize: number;
    deckRemaining: number;
    selectedHandIndex: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startDuel?: () => void;
  playMetalOnSlot?: (handIndex: number, slotIndex: number) => boolean;
  toggleScroll?: () => void;
  activateGuard?: () => boolean;
  placeBurner?: (slotIndex: number) => boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        getItem?: (key: string) => Promise<string | null> | string | null;
        setItem?: (key: string, value: string) => Promise<void> | void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
