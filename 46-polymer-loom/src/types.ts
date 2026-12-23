export type MonomerType = 'flex' | 'elasto' | 'aramid' | 'thermo' | 'bio';

export type CrossLinkType = 'flexible' | 'covalent' | 'lattice';

export type ToolMode = 'weave' | 'crosslink' | 'erase';

export type TestMode = 'pull' | 'tear' | 'impact';

export type GameScreen = 'title' | 'playing' | 'testing' | 'result';

export interface MonomerSpec {
  id: MonomerType;
  name: string;
  shortTag: string;
  chemistryLabel: string;
  unlockStars: number;
  spriteKey: string;
  iconPath: string;
  colorHex: number;
  cssColor: string;
  stiffness: number;     // 0.15 (stretchy) .. 0.96 (rigid)
  maxStretch: number;    // multiplier of rest length before snap (e.g. 2.75 = +175% stretch)
  tensileStrength: number; // Newtons contributed per intact bond
  restitution: number;   // 0.2 .. 0.96 bounce factor for impactors
  brittle: boolean;      // true for thermosets (shatter energy transfer on snap)
  isNatural: boolean;    // true for Bio-Cellulose eco bonus
}

export interface CatalystSpec {
  id: CrossLinkType;
  name: string;
  shortTag: string;
  unlockStars: number;
  colorHex: number;
  cssColor: string;
  stiffnessMul: number;
  stretchMul: number;
  strengthBonus: number;
}

export interface LoomNode {
  id: string; // `${col},${row}`
  col: number;
  row: number;
  type: MonomerType;
}

export interface LoomBond {
  a: string; // node id
  b: string; // node id
  isCrossLink: boolean;
  catalyst?: CrossLinkType;
}

export interface LoomBlueprint {
  nodes: LoomNode[];
  bonds: LoomBond[];
}

export interface ContractTargets {
  minStressN?: number;
  minStretchPct?: number;
  maxStretchPct?: number;
  minIntegrityPct: number;
  requiredImpacts?: number;
  minBioRatio?: number;
}

export interface ContractSpec {
  id: string;
  index: number;
  name: string;
  mode: TestMode;
  summary: string;
  hint: string;
  targets: ContractTargets;
  pullTargetN: number;     // Force target the jaws ramp up to
  pullMaxDistRatio: number; // Max jaw pull extension ratio of loom width
  impactCount: number;
  impactMass: number;
  impactSpeed: number;
  tearNotch: boolean;      // Pre-weakens center edge for tear-propagation challenge
  parBeadCount: number;    // Efficient bead budget for 3-star rating
  isSandbox?: boolean;
}

export interface TestMetrics {
  stressN: number;
  peakStressN: number;
  stretchPct: number;
  peakStretchPct: number;
  integrityPct: number;
  peakStrain: number;
  intactBonds: number;
  totalBonds: number;
  impactsCaught: number;
  impactsDropped: number;
  impactsRequired: number;
  elapsedSec: number;
  progress01: number;
  bioRatio: number;
}

export interface TestResult {
  passed: boolean;
  stars: number; // 0..3
  newStarsEarned: number;
  newlyUnlocked: string[];
  metrics: TestMetrics;
  insight: string;
}

export interface SaveData {
  schemaVersion: number;
  starsByContract: Record<string, number>;
  currentContractId: string;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    stars: number;
    contractId: string;
    phase: 'title' | 'weave' | 'test' | 'result';
    nodeCount: number;
    bondCount: number;
    metrics: TestMetrics;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  loadPreset(preset: 'film' | 'rubber' | 'armor' | 'clear'): void;
  runTest(): void;
  stopTest(): void;
  selectContract(contractId: string): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(cb: () => Record<string, unknown>, opts?: { intervalMs?: number }): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
        hide?(): void;
      };
    };
  }
}
