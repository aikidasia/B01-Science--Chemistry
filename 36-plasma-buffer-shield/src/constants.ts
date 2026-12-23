export const PH_MIN = 7.35;
export const PH_MAX = 7.45;
export const PH_TARGET = 7.4;

// Arena logical radius (world coordinates centered at 0,0)
export const ARENA_RADIUS = 500;
export const CORE_RADIUS = 56;
export const PLAYER_RADIUS = 24;

// Buffer chemistry parameters
export const MAX_BUFFER = 100;
export const INITIAL_BUFFER = 52;
export const BUFFER_DEPLOY_COST = 5;
export const BUFFER_CONVERT_GAIN = 6.5; // Neutralizing H+ with HCO3- produces H2CO3, and vice-versa
export const BUFFER_PASSIVE_REGEN = 1.6; // Per second when shield energy > 0
export const BUFFER_ENERGY_REGEN_COST = 1.2; // Energy consumed per second to synthesize buffer

export const MAX_ENERGY = 100;
export const INITIAL_ENERGY = 70;
export const ENERGY_PER_NEUTRALIZE = 9;
export const ENERGY_PER_HARSH = 18;
export const ENERGY_SHIELD_ABSORB_COST = 24;

// pH shifts on unbuffered core impact
export const PH_IMPACT_NORMAL = 0.016;
export const PH_IMPACT_HARSH = 0.028;
export const PH_RECOVERY_ON_NEUTRALIZE = 0.0022;

// Combat & motion
export const PLAYER_ACCEL = 1150;
export const PLAYER_MAX_SPEED = 320;
export const PLAYER_DRAG = 0.88;
export const BUFFER_PROJECTILE_SPEED = 560;
export const BUFFER_FIRE_COOLDOWN_MS = 175;
export const HITSTOP_HARSH_MS = 65;

// Blood pressure surge timings (seconds)
export const SURGE_INTERVAL_MIN = 15;
export const SURGE_INTERVAL_MAX = 20;
export const SURGE_TELEGRAPH_SEC = 2.4;
export const SURGE_DURATION_SEC = 3.2;
export const SURGE_FORCE_PLAYER = 210;
export const SURGE_FORCE_ION = 115;

// Palette (luminous coral, teal, soft gold, deep crimson-plum)
export const COLORS = {
  bgDeep: 0x160912,
  bgPanel: 0x1d0e1a,
  panelStroke: 0x5c3752,
  coral: 0xff6b6b,
  coralBright: 0xff8a7a,
  coralHex: '#ff7369',
  teal: 0x32e0d4,
  tealBright: 0x7efcf2,
  tealHex: '#3ce6da',
  gold: 0xf7cf74,
  goldBright: 0xffebb0,
  goldHex: '#f7cf74',
  creamHex: '#fff4df',
  mutedHex: '#c8b3c2',
  dangerHex: '#ff5266',
  safeHex: '#7ef5b8',
} as const;

export const FONT_DISPLAY = 'ChakraPetch, sans-serif';
export const FONT_BODY = 'VarelaRound, sans-serif';
