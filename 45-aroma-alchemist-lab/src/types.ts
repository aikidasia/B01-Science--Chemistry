export type FunctionalGroupId = 'OH' | 'COOH' | 'COO' | 'CHO' | 'NH2';

export type SkeletonId = 'isoamyl' | 'salicyl' | 'vanillyl' | 'cinnamyl' | 'octyl';

export interface FunctionalGroupDef {
  id: FunctionalGroupId;
  formula: string;
  name: string;
  shortName: string;
  spriteKey: string;
  colorHex: number;
  cssColor: string;
  polarityDelta: number;
  aromaNote: string;
  solubilityNote: string;
}

export interface SkeletonNode {
  x: number;
  y: number;
  label?: string;
}

export interface SkeletonBond {
  from: number;
  to: number;
  double?: boolean;
}

export interface SkeletonDef {
  id: SkeletonId;
  name: string;
  shortLabel: string;
  formula: string;
  basePolarity: number;
  nodes: SkeletonNode[];
  bonds: SkeletonBond[];
  /** Normalized [-1..1] attachment site positions relative to beaker center */
  sites: { x: number; y: number; label: string }[];
}

export interface RecipeDef {
  id: string;
  scentName: string;
  chemicalName: string;
  skeletonId: SkeletonId;
  /** Groups that directly satisfy the recipe (order-independent) */
  directGroups: FunctionalGroupId[];
  /** If true, combining -OH + -COOH and catalyzing esterification produces this scent! */
  esterificationPath?: boolean;
  /** Short chemistry hint shown on customer order cards */
  hint: string;
  aromaProfile: string;
  polarityLabel: string;
  solubilityLabel: string;
  liquidColor: number;
  ribbonColors: number[];
  rewardCoins: number;
  rewardRep: number;
  isAutumnSpecial?: boolean;
}

export interface BeakerState {
  id: number;
  unlocked: boolean;
  skeletonId: SkeletonId;
  attachedGroups: (FunctionalGroupId | null)[];
  esterified: boolean;
  esterBonus: boolean;
  stability: number; // 0..100
  separating: boolean;
  fizzing: boolean;
  fizzTimer: number;
  matchedRecipeId: string | null;
  aromaLabel: string;
  polarityValue: number;
  polarityLabel: string;
  solubilityLabel: string;
  liquidColor: number;
  statusHint: string;
  canEsterify: boolean;
}

export interface OrderCard {
  uid: string;
  recipeId: string;
  customerName: string;
  isRushOrder: boolean;
  timeRemaining: number;
  maxTime: number;
  bonusCoins: number;
}

export interface UpgradeState {
  beakerCount: number; // 1..3
  stirrerLevel: number; // 0..2
  infuserLevel: number; // 0..2
}

export interface SaveData {
  schemaVersion: number;
  coins: number;
  reputation: number;
  ordersCompleted: number;
  upgrades: UpgradeState;
  muted: boolean;
}

export interface GamePublicState {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  coins: number;
  reputation: number;
  ordersCompleted: number;
  lives: number;
  activeBeakerId: number;
  fairActive: boolean;
  fairTimeRemaining: number;
  beakerCount: number;
  orderCount: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GamePublicState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  attachGroup(beakerId: number, siteIndex: number, groupId: FunctionalGroupId): void;
  catalyzeEster(beakerId: number): boolean;
  stirActiveBeaker(): void;
  serveOrder(orderUid?: string): boolean;
  triggerAutumnFair(): void;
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
          provider: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(controls: unknown): void;
      };
    };
  }
}
