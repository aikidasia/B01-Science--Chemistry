import { BladderZone, InputState, SubPhysicsState, UpgradeLevels } from './types';

export const WORLD_WIDTH = 3600;
export const SURFACE_Y = 200;
export const FLOOR_Y = 2400;
export const PX_PER_METER = 22; // 2200 px = 100 m depth => 1.0 atm to 11.0 atm

export const NEUTRAL_VOLUME = 100; // Liters for neutral buoyancy
export const MIN_GAS = 25;
export const MAX_GAS = 1600;

export interface UpgradeSpec {
  id: keyof UpgradeLevels;
  name: string;
  desc: string;
  baseCost: number;
  costStep: number;
  maxLevel: number;
}

export const UPGRADE_SPECS: UpgradeSpec[] = [
  {
    id: 'pump',
    name: 'Turbo Ballast Pump',
    desc: '+30% faster air pumping & venting under high pressure.',
    baseCost: 50,
    costStep: 55,
    maxLevel: 5,
  },
  {
    id: 'hull',
    name: 'Titanium Hull Frame',
    desc: '+25 max hull integrity & wider safe bladder margin.',
    baseCost: 60,
    costStep: 65,
    maxLevel: 5,
  },
  {
    id: 'oxygen',
    name: 'Abyssal O₂ Tanks',
    desc: '+18 seconds of dive oxygen before tunnel vision.',
    baseCost: 55,
    costStep: 60,
    maxLevel: 5,
  },
  {
    id: 'thruster',
    name: 'Hydro-Jet Thrusters',
    desc: '+16% horizontal & vertical thrust speed.',
    baseCost: 45,
    costStep: 50,
    maxLevel: 5,
  },
];

export function getUpgradeCost(spec: UpgradeSpec, currentLevel: number): number {
  return spec.baseCost + currentLevel * spec.costStep;
}

export function depthFromY(y: number): number {
  return Math.max(0, (y - SURFACE_Y) / PX_PER_METER);
}

export function pressureFromDepth(depthMeters: number): number {
  // Real hydrostatic pressure: 1 atm at surface + 1 atm per 10 meters of seawater
  return 1.0 + depthMeters / 10.0;
}

export function getSafeThresholds(hullLevel: number): {
  crush: number;
  lowWarn: number;
  highWarn: number;
  rupture: number;
} {
  const bonus = hullLevel * 4;
  return {
    crush: Math.max(30, 48 - bonus),
    lowWarn: Math.max(44, 62 - bonus),
    highWarn: Math.min(168, 144 + bonus),
    rupture: Math.min(190, 165 + bonus),
  };
}

export function classifyBladderZone(volume: number, hullLevel: number): BladderZone {
  const t = getSafeThresholds(hullLevel);
  if (volume < t.crush) return 'crush';
  if (volume < t.lowWarn) return 'low_warn';
  if (volume > t.rupture) return 'rupture';
  if (volume > t.highWarn) return 'high_warn';
  return 'safe';
}

export function createInitialSubState(upgrades: UpgradeLevels): SubPhysicsState {
  const maxHull = 100 + upgrades.hull * 25;
  const maxOxygen = 75 + upgrades.oxygen * 18;
  const startY = SURFACE_Y + 95;
  const depth = depthFromY(startY);
  const p = pressureFromDepth(depth);
  const n = NEUTRAL_VOLUME * p;
  return {
    x: 520,
    y: startY,
    vx: 0,
    vy: 0,
    facingRight: true,
    depthMeters: depth,
    pressureAtm: p,
    gasAmount: n,
    volumeLiters: NEUTRAL_VOLUME,
    refPressure: p,
    refVolume: NEUTRAL_VOLUME,
    hull: maxHull,
    maxHull,
    oxygen: maxOxygen,
    maxOxygen,
    zone: 'safe',
    inThermalPlume: false,
    thermalHeat: 0,
    pumping: false,
    venting: false,
  };
}

export interface StepResult {
  hullDamaged: boolean;
  damageReason: 'crush' | 'rupture' | null;
}

export function stepSubmarinePhysics(
  sub: SubPhysicsState,
  input: InputState,
  upgrades: UpgradeLevels,
  dt: number,
  inThermalPlume: boolean,
  plumeStrength: number
): StepResult {
  const clampedDt = Math.min(dt, 0.05);
  sub.inThermalPlume = inThermalPlume;

  // Thermal plume heats bladder slightly (up to +22% temporary volume expansion)
  const targetHeat = inThermalPlume ? 1 : 0;
  sub.thermalHeat += (targetHeat - sub.thermalHeat) * Math.min(1, clampedDt * (inThermalPlume ? 4.5 : 2.2));

  // Depth & external hydrostatic pressure
  sub.depthMeters = depthFromY(sub.y);
  sub.pressureAtm = pressureFromDepth(sub.depthMeters);

  // Pump / Vent ballast gas (n = P * V)
  const pumpMult = 1 + upgrades.pump * 0.30;
  // Scale gas flow with external pressure so deep dives feel snappy and controllable
  const flowRate = 68 * pumpMult * (0.65 + 0.55 * sub.pressureAtm);

  sub.pumping = input.pump && !input.vent;
  sub.venting = input.vent && !input.pump;

  if (sub.pumping) {
    sub.gasAmount = Math.min(MAX_GAS, sub.gasAmount + flowRate * clampedDt);
  } else if (sub.venting) {
    sub.gasAmount = Math.max(MIN_GAS, sub.gasAmount - flowRate * clampedDt);
  }

  // Boyle's Law: V = n / P_ext (modulated by thermal vent heat)
  const thermalFactor = 1 + sub.thermalHeat * 0.22;
  sub.volumeLiters = (sub.gasAmount / sub.pressureAtm) * thermalFactor;

  // Whenever gas amount n changes via pump/vent, update the reference state (P1, V1)
  // so during free ascent/descent the HUD shows live P1*V1 = P2*V2 conservation!
  if (sub.pumping || sub.venting) {
    sub.refPressure = sub.pressureAtm;
    sub.refVolume = sub.gasAmount / sub.pressureAtm;
  }

  // Buoyancy acceleration from bladder volume vs neutral 100 L
  // Larger V => upward (-Y); smaller V => downward (+Y)
  const volDiff = sub.volumeLiters - NEUTRAL_VOLUME;
  const buoyancyAccel = -volDiff * 3.1;

  // Thruster acceleration
  const thrustMult = 1 + upgrades.thruster * 0.16;
  const horizAccel = 560 * thrustMult;
  const vertAccel = 400 * thrustMult;

  let ax = 0;
  let ay = buoyancyAccel;

  if (input.left) {
    ax -= horizAccel;
    sub.facingRight = false;
  }
  if (input.right) {
    ax += horizAccel;
    sub.facingRight = true;
  }
  if (input.up) {
    ay -= vertAccel;
  }
  if (input.down) {
    ay += vertAccel;
  }

  // Thermal vent updraft pushes sub upward strongly!
  if (inThermalPlume) {
    ay -= 420 * plumeStrength;
  }

  // Integrate velocity with underwater hydrodynamic drag
  sub.vx += ax * clampedDt;
  sub.vy += ay * clampedDt;

  const dragX = Math.exp(-2.6 * clampedDt);
  const dragY = Math.exp(-2.2 * clampedDt);
  sub.vx *= dragX;
  sub.vy *= dragY;

  // Clamp max speeds
  const maxVx = 290 * thrustMult;
  const maxVy = 285 * thrustMult;
  sub.vx = Math.max(-maxVx, Math.min(maxVx, sub.vx));
  sub.vy = Math.max(-maxVy, Math.min(maxVy, sub.vy));

  // Integrate position & clamp to trench bounds
  sub.x += sub.vx * clampedDt;
  sub.y += sub.vy * clampedDt;

  if (sub.x < 90) {
    sub.x = 90;
    sub.vx = Math.max(0, sub.vx);
  } else if (sub.x > WORLD_WIDTH - 90) {
    sub.x = WORLD_WIDTH - 90;
    sub.vx = Math.min(0, sub.vx);
  }

  if (sub.y < SURFACE_Y) {
    sub.y = SURFACE_Y;
    sub.vy = Math.max(0, sub.vy);
  } else if (sub.y > FLOOR_Y - 58) {
    sub.y = FLOOR_Y - 58;
    sub.vy = Math.min(0, sub.vy);
  }

  // Recompute depth/pressure/volume after position clamp
  sub.depthMeters = depthFromY(sub.y);
  sub.pressureAtm = pressureFromDepth(sub.depthMeters);
  sub.volumeLiters = (sub.gasAmount / sub.pressureAtm) * thermalFactor;
  sub.zone = classifyBladderZone(sub.volumeLiters, upgrades.hull);

  // Oxygen countdown
  sub.oxygen = Math.max(0, sub.oxygen - clampedDt);

  // Hull damage if bladder is outside safe crush/rupture limits
  let hullDamaged = false;
  let damageReason: 'crush' | 'rupture' | null = null;
  const thresholds = getSafeThresholds(upgrades.hull);

  if (sub.zone === 'crush') {
    const severity = Math.min(2.5, 0.7 + (thresholds.crush - sub.volumeLiters) / 22);
    sub.hull = Math.max(0, sub.hull - 14 * severity * clampedDt);
    hullDamaged = true;
    damageReason = 'crush';
  } else if (sub.zone === 'rupture') {
    const severity = Math.min(2.5, 0.7 + (sub.volumeLiters - thresholds.rupture) / 28);
    sub.hull = Math.max(0, sub.hull - 15 * severity * clampedDt);
    hullDamaged = true;
    damageReason = 'rupture';
  }

  return { hullDamaged, damageReason };
}
