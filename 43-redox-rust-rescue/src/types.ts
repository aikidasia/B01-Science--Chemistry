export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export type AnodeType = 'none' | 'zn' | 'mg';

export type CorrosionSeverity = 'moderate' | 'severe';

export type NodeTier = 'upper' | 'lower';

export interface BridgeNode {
  id: number;
  pierIndex: number;
  tier: NodeTier;
  x: number;
  y: number;
  /** 0 to 100 corrosion level. At 100, pier section suffers structural damage. */
  corrosion: number;
  /** Whether active saltwater oxidation is underway */
  activeCorrosion: boolean;
  /** Moderate = Fe -> Fe2+ + 2e- (Zn ideal); Severe = Fe -> Fe3+ + 3e- (Mg required) */
  severity: CorrosionSeverity;
  /** Hidden sub-surface corrosion until revealed by scanner proximity or sonar */
  subSurface: boolean;
  revealed: boolean;
  /** Has player scanned this node to inspect its oxidation equation */
  scanned: boolean;
  /** Installed sacrificial anode */
  anode: AnodeType;
  /** Remaining anode charge 0..100 */
  anodeCharge: number;
  /** Remaining sealant protection timer in seconds */
  sealantTimer: number;
  /** Exposed bare steel timer after barge impact (2x rust speed unless sealed) */
  exposedTimer: number;
  /** Visual cascade glow timer after attaching optimal anode */
  cascadeTimer: number;
  /** Flash timer on damage or action */
  flashTimer: number;
}

export interface RogueBarge {
  id: number;
  targetPierIndex: number;
  direction: 1 | -1;
  x: number;
  y: number;
  speed: number;
  warningTimer: number;
  impacted: boolean;
  retreatTimer: number;
  sprite?: Phaser.GameObjects.Image;
}

export interface SonarPulse {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export interface ElectronParticle {
  x: number;
  y: number;
  tx: number;
  ty: number;
  t: number;
  speed: number;
  color: number;
}

export interface WaveConfig {
  wave: number;
  name: string;
  duration: number;
  corrosionInterval: number;
  corrosionRate: number;
  severeChance: number;
  subSurfaceChance: number;
  bargeInterval: number;
  fogTarget: number;
  rainIntensity: number;
}

export interface SaveRecord {
  schemaVersion: number;
  highScore: number;
  bestWave: number;
  muted: boolean;
}

export interface AnimMeta {
  origin: [number, number];
  textureSize: [number, number];
  contentBox: [number, number, number, number];
  cycleSeconds?: number;
  strideHeights?: number;
  frameRate?: number;
  frameCount?: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  credits: number;
  highScore: number;
  wave: number;
  maxWaves: number;
  waveTimeLeft: number;
  integrity: number;
  lives: number;
  radarLevel: number;
  sonarCooldown: number;
  fogDensity: number;
  activeAlarms: number;
  player: {
    x: number;
    y: number;
    rappelling: boolean;
    pierIndex: number;
    stunned: boolean;
  };
  nearestNode: {
    id: number;
    corrosion: number;
    severity: CorrosionSeverity;
    anode: AnodeType;
    scanned: boolean;
    subSurface: boolean;
    revealed: boolean;
  } | null;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          cb: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string }
        ) => () => void;
      };
      gamepad?: {
        setControls(controls: Record<string, unknown> | null): void;
      };
    };
  }
}
