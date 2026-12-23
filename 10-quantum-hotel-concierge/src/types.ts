export type SubshellId = '1s' | '2s' | '2p' | '3s' | '3p' | '4s' | '3d';

export interface SubshellDef {
  id: SubshellId;
  order: number; // 0 = lowest energy (1s), 6 = highest energy (3d)
  boxes: number; // number of degenerate orbitals (1, 3, or 5)
  capacity: number; // boxes * 2
  floorNumber: number; // 1..7
  label: string;
  energyTag: string;
}

export interface ElementShift {
  atomicNumber: number;
  symbol: string;
  name: string;
  isNobleGas: boolean;
  hint: string;
}

export interface OrbitalBoxState {
  subshellIndex: number;
  boxIndex: number;
  up: boolean;
  down: boolean;
}

export type ViolationKind = 'AUFBAU' | 'HUND' | 'PAULI' | 'COMPLETE';

export interface PlacementResult {
  valid: boolean;
  spin?: 'up' | 'down';
  violation?: ViolationKind;
  message: string;
  expectedSubshellIndex?: number;
}

export interface WarningTagState {
  active: boolean;
  subshellIndex: number;
  boxIndex: number;
  timer: number;
}

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  bestScore: number;
  lives: number;
  shiftIndex: number;
  elementSymbol: string;
  elementName: string;
  targetElectrons: number;
  placedElectrons: number;
  energy: number; // 0..100
  streak: number;
  violationsThisShift: number;
  warningActive: boolean;
  vipActive: boolean;
  configString: string;
  player: {
    floorIndex: number;
    x: number;
    y: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(): void;
  clickOrbital?(subshellIndex: number, boxIndex: number): PlacementResult;
  triggerScientist?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        getItem?(key: string): Promise<string | null> | string | null;
        setItem?(key: string, value: string): Promise<void> | void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
