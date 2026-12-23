export type ChangeType = 'physical' | 'chemical';

export type IngredientId = 'fruit' | 'sugar' | 'dough' | 'lemon_soda';

export type DishId =
  | 'sliced_fruit'
  | 'berry_icepop'
  | 'sugar_water'
  | 'caramel_sugar'
  | 'baked_bread'
  | 'fizzy_lemonade'
  | 'scrap';

export type CarriedItem =
  | { kind: 'ingredient'; id: IngredientId; label: string; icon: string }
  | { kind: 'dish'; id: DishId; label: string; icon: string; changeType?: ChangeType };

export type StationKind =
  | 'pantry_fruit'
  | 'pantry_sugar'
  | 'pantry_dough'
  | 'pantry_lemon'
  | 'prep_chop'
  | 'prep_freeze'
  | 'prep_dissolve'
  | 'prep_caramelize'
  | 'prep_bake'
  | 'prep_react'
  | 'serve'
  | 'recycle'
  | 'workbench';

export interface DishDef {
  id: DishId;
  name: string;
  changeType: ChangeType;
  ingredient: IngredientId;
  station: StationKind;
  stationShort: string;
  icon: string;
  clues: string[];
  clueCallout: string;
  baseScore: number;
}

export interface OrderItem {
  uid: number;
  dishId: DishId;
  patience: number;
  maxPatience: number;
  hideTypeBadge: boolean;
}

export interface TriviaQuestion {
  prompt: string;
  answer: ChangeType;
  explanation: string;
}

export type UpgradeId = 'auto_stirrer' | 'speed_boots' | 'warming_lamps' | 'catalyst_flask';

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  icon: string;
  description: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
}

export type GameScreen = 'title' | 'playing' | 'inspection' | 'upgrades' | 'gameover';

export interface PublicGameState {
  screen: GameScreen;
  score: number;
  bestScore: number;
  streak: number;
  maxStreak: number;
  lives: number;
  maxLives: number;
  tokens: number;
  dishesServed: number;
  inspectionsPassed: number;
  activeOrders: number;
  carrying: string | null;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: PublicGameState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  triggerInspection(): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
      };
      gamepad?: {
        setControls?(cfg: unknown): void;
      };
    };
  }
}
