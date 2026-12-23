import { WaveConfig } from './types';

export const WORLD_WIDTH = 2200;
export const WORLD_HEIGHT = 680;

export const DECK_Y = 228;
export const UPPER_NODE_Y = 266;
export const LOWER_NODE_Y = 456;
export const WATER_Y = 532;

export const PIER_X = [300, 700, 1100, 1500, 1900] as const;

export const PLAYER_RUN_SPEED = 275;
export const PLAYER_RAPPEL_SPEED = 220;
export const PIER_SNAP_RADIUS = 56;
export const NODE_INTERACT_RADIUS = 108;

export const RADAR_RANGES = [170, 290, 440] as const;
export const RADAR_UPGRADE_COSTS = [0, 220, 460] as const;

export const SONAR_COOLDOWN = 8.5;
export const SONAR_MAX_RADIUS = 760;
export const SONAR_REVEAL_DURATION = 8.0;

export const SEALANT_DURATION = 12.0;
export const SEALANT_COOLDOWN = 4.0;
export const SEALANT_SLOW_FACTOR = 0.22; // reduces oxidation rate by 78%

export const ZINC_DURATION = 28.0; // seconds at full load
export const MAGNESIUM_DURATION = 24.0; // seconds at full load

export const ALARM_THRESHOLD = 75;

export const WAVES: WaveConfig[] = [
  {
    wave: 1,
    name: 'COASTAL MIST',
    duration: 36,
    corrosionInterval: 7.5,
    corrosionRate: 4.0,
    severeChance: 0.25,
    subSurfaceChance: 0.2,
    bargeInterval: 999,
    fogTarget: 0.08,
    rainIntensity: 0.25,
  },
  {
    wave: 2,
    name: 'RISING TIDE',
    duration: 40,
    corrosionInterval: 6.4,
    corrosionRate: 4.8,
    severeChance: 0.42,
    subSurfaceChance: 0.35,
    bargeInterval: 19,
    fogTarget: 0.18,
    rainIntensity: 0.45,
  },
  {
    wave: 3,
    name: 'SALT FOG SQUALL',
    duration: 42,
    corrosionInterval: 5.8,
    corrosionRate: 5.5,
    severeChance: 0.52,
    subSurfaceChance: 0.5,
    bargeInterval: 17,
    fogTarget: 0.62,
    rainIntensity: 0.65,
  },
  {
    wave: 4,
    name: 'GALE SURGE',
    duration: 45,
    corrosionInterval: 5.0,
    corrosionRate: 6.3,
    severeChance: 0.6,
    subSurfaceChance: 0.5,
    bargeInterval: 14,
    fogTarget: 0.42,
    rainIntensity: 0.82,
  },
  {
    wave: 5,
    name: 'CATEGORY 3 STORM',
    duration: 48,
    corrosionInterval: 4.4,
    corrosionRate: 7.2,
    severeChance: 0.68,
    subSurfaceChance: 0.6,
    bargeInterval: 12,
    fogTarget: 0.72,
    rainIntensity: 1.0,
  },
];

export const REDOX_INFO = {
  moderate: {
    equation: 'Fe(0) → Fe²⁺(+2) + 2e⁻',
    oxChange: 'Ox: 0 → +2 (Moderate)',
    recommended: 'zn' as const,
    anodeEq: 'Zn(0) → Zn²⁺(+2) + 2e⁻',
    potential: 'E°(Zn) = -0.76V < E°(Fe) = -0.44V',
  },
  severe: {
    equation: 'Fe(0) → Fe³⁺(+3) + 3e⁻',
    oxChange: 'Ox: 0 → +3 (SEVERE!)',
    recommended: 'mg' as const,
    anodeEq: 'Mg(0) → Mg²⁺(+2) + 2e⁻',
    potential: 'E°(Mg) = -2.37V High Driving ΔE',
  },
} as const;
