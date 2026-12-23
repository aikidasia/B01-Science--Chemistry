export type ElementSymbol = 'H' | 'C' | 'N' | 'O' | 'F' | 'Cl' | 'S' | 'P';

export interface ElementDef {
  symbol: ElementSymbol;
  name: string;
  atomicNumber: number;
  valenceElectrons: number;
  targetShell: number; // 2 for H (duet), 8 for others (octet)
  electronegativity: number;
  radius: number;
  coreColor: string;
  accentColor: string;
  glowColor: string;
}

export type BondPolarity = 'nonpolar' | 'polar' | 'ionic';

export interface AtomEntity {
  id: number;
  element: ElementSymbol;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  sharedElectrons: number; // 2 per bond order
  totalElectrons: number; // valence + bondOrders (since each bond contributes 1 from partner)
  isSatisfied: boolean;
  isOverbonded: boolean;
  stress: number; // 0..1
  wobblePhase: number;
  pulseTimer: number;
}

export interface BondEntity {
  id: number;
  atomA: number;
  atomB: number;
  order: 1 | 2 | 3; // single, double, triple
  deltaEN: number;
  polarity: BondPolarity;
  pullDir: number; // -1 toward A, 0 balanced, +1 toward B
  stress: number; // 0..1
  wobbleAmp: number;
  wobbleTimer: number;
  shockCooldown: number;
  dampened: boolean;
  electronPhase: number;
  createdAt: number;
}

export interface DampenerEntity {
  id: number;
  x: number;
  y: number;
  radius: number;
  pulsePhase: number;
}

export interface ShockwaveEntity {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  dampened: boolean;
}

export interface ParticleEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface FloatingCallout {
  x: number;
  y: number;
  vy: number;
  text: string;
  subtext?: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface OperatorEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  radius: number;
  targetX: number | null;
  targetY: number | null;
  thrust: number;
}

export interface TargetMolecule {
  formula: string; // e.g. 'H₂O', 'CO₂', 'HCl', 'HCN'
  name: string;
  composition: Partial<Record<ElementSymbol, number>>;
  requiredBondOrders?: number[]; // optional sorted bond order check
  satisfied: boolean;
}

export interface LevelAtomSpawn {
  element: ElementSymbol;
  x: number; // world coordinates
  y: number;
}

export interface LevelSpec {
  id: number;
  title: string;
  subtitle: string;
  hint: string;
  worldWidth: number;
  worldHeight: number;
  dampenerCharges: number;
  atoms: LevelAtomSpawn[];
  targets: Omit<TargetMolecule, 'satisfied'>[];
  isSandbox?: boolean;
}

export type GameScreen = 'title' | 'playing' | 'level_complete' | 'gameover';

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  unlockedLevel: number;
  completedLevels: number[];
  muted: boolean;
}

export interface UiButtonRect {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sublabel?: string;
  active?: boolean;
  disabled?: boolean;
  accent?: string;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    levelIndex: number;
    levelTitle: string;
    stabilizedCount: number;
    totalTargets: number;
    bondCount: number;
    dampenerCharges: number;
    dampenersPlaced: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel(index: number): void;
  formBond(atomIdA: number, atomIdB: number): boolean;
  removeBond(atomIdA: number, atomIdB: number): boolean;
  placeDampener(x?: number, y?: number): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          callback: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
