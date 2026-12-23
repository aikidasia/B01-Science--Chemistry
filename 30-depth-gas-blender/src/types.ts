export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export type DivePhase =
  | 'blending'
  | 'descending'
  | 'rescuing'
  | 'ascending'
  | 'aborting'
  | 'result'
  | 'purging';

export type GasKey = 'o2' | 'n2' | 'he';

export interface GasMix {
  /** Integer percentages summing to 100 */
  o2: number;
  n2: number;
  he: number;
}

export interface PartialPressures {
  pTotal: number;
  pO2: number;
  pN2: number;
  pHe: number;
  boostPressureAdd: number;
}

export type GasStatus = 'safe' | 'hypoxia' | 'toxicity' | 'narcosis' | 'caution';

export interface SafetyAssessment {
  pressures: PartialPressures;
  o2Status: GasStatus;
  n2Status: GasStatus;
  heStatus: 'safe';
  maxSafePo2: number;
  minSafePo2: number;
  maxSafePn2: number;
  isSafe: boolean;
  warnings: string[];
  primaryFailure: string | null;
  efficiencyStars: number;
  mixLabel: string;
}

export interface DiveMission {
  id: number;
  name: string;
  depthM: number;
  zoneName: string;
  brief: string;
  recommendedHeMax: number;
  baseReward: number;
}

export interface DiveOutcome {
  success: boolean;
  mission: DiveMission;
  mix: GasMix;
  assessment: SafetyAssessment;
  hybridBoost: boolean;
  pointsEarned: number;
  stars: number;
  abortDepthM: number | null;
  diagnosis: string;
}

export interface SaveData {
  highScore: number;
  bestMission: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: DivePhase;
  score: number;
  highScore: number;
  lives: number;
  missionIndex: number;
  missionDepthM: number;
  diverDepthM: number;
  mix: GasMix;
  hybridBoost: boolean;
  isSafe: boolean;
  pTotal: number;
  pO2: number;
  pN2: number;
  pHe: number;
  player: { x: number; y: number; depthM: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setMix(o2: number, n2: number, he: number): void;
  setHybridBoost(enabled: boolean): void;
  triggerPurge(): void;
  sendDiver(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          cb: () => Record<string, unknown>,
          opts?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
