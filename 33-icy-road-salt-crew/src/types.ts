export type SoluteId = 'sugar' | 'nacl' | 'cacl2' | 'mgcl2';

export interface SoluteDef {
  id: SoluteId;
  name: string;
  formula: string;
  label: string;
  vanTHoff: number; // i
  doseMolality: number; // mol/kg added per truckload
  maxDeltaTf: number; // saturation cap (°C)
  cost: number; // municipal dollars per dispatch
  tonsPerDose: number;
  colorHex: string;
  colorInt: number;
  blackIceBonus: boolean;
  shortNote: string;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface RoadZoneConfig {
  id: string;
  name: string;
  shortName: string;
  isBridge: boolean;
  elevation: 'valley' | 'mid' | 'high';
  points: Point2D[];
  badgePos: Point2D;
  dispatchTarget: Point2D;
  initialTemp: number;
  minTemp: number;
}

export interface RoadZoneState {
  config: RoadZoneConfig;
  roadTemp: number; // Current road surface temperature (°C, negative)
  targetTemp: number; // Smoothly approaches targetTemp
  effectiveDeltaTf: number; // Total current freezing point depression (°C, >= 0)
  lastSoluteId: SoluteId | null;
  lastI: number;
  lastMolality: number;
  isBlackIce: boolean;
  blackIceTimer: number;
  isFrozen: boolean; // roadTemp <= -effectiveDeltaTf || isBlackIce
  clearedFlashTimer: number;
  truckEnRouteId: number | null;
}

export interface ShiftConfig {
  index: number; // 1, 2, 3
  name: string;
  durationSec: number;
  startingBudget: number;
  truckCount: number;
  dilutionRate: number; // °C of ΔTf washed away per second by snowfall
  tempDropEvents: { timeSec: number; deltaC: number; message: string }[];
  blackIceEvents: { timeSec: number; zoneId: string; tempC: number; message: string }[];
  initialTemps: Record<string, number>;
}

export type ScreenState = 'title' | 'playing' | 'shift_summary' | 'gameover' | 'victory';

export interface RadioMessage {
  tag: string;
  text: string;
  urgent: boolean;
}

export interface ShiftStats {
  shiftIndex: number;
  shiftName: string;
  budgetLeft: number;
  passability: number;
  grade: 'S' | 'A' | 'B' | 'C';
  dispatches: number;
  optimalDispatches: number;
  wastedDispatches: number;
  blackIceCleared: number;
  note: string;
}

export interface GameSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  shift: number;
  budget: number;
  passability: number;
  timeRemaining: number;
  selectedSolute: SoluteId;
  frozenZones: number;
  totalZones: number;
  player: { x: number; y: number; activeTrucks: number };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectSolute(id: SoluteId): void;
  dispatchToZone(zoneId: string): boolean;
  startShift(shiftIndex?: number): void;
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
        setControls?: (cfg: unknown) => void;
      };
    };
  }
}
