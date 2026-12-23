import type { ControlInputs, GasPhysicsState, ZoneDef } from './types';

// Reference Gas Law Constants
export const T0_KELVIN = 300;          // Baseline temperature (K)
export const V0_VOLUME = 100;          // Envelope volume at T0 (m^3) -> V/T = 1/3 m^3/K
export const P0_PRESSURE = 150;        // Rigid tank pressure at T0 (kPa) -> P/T = 0.5 kPa/K

// Operational thresholds
export const V_NEUTRAL = 115;          // Neutral buoyancy envelope volume (m^3, T_env = 345 K)
export const T_ENV_MIN = 220;
export const T_ENV_MAX = 465;
export const T_TANK_MIN = 230;
export const P_WARN_KPA = 225;         // Warning threshold (T_tank = 450 K)
export const P_REDLINE_KPA = 260;      // Rupture redline (T_tank = 520 K)

export const WORLD_HEIGHT = 720;
export const BASE_FORWARD_SPEED = 148; // px/s

/** Charles's Law: V2 = V1 * (T2 / T1) */
export function computeEnvelopeVolume(tempEnvK: number): number {
  return V0_VOLUME * (tempEnvK / T0_KELVIN);
}

/** Gay-Lussac's Law: P2 = P1 * (T2 / T1) */
export function computeTankPressure(tempTankK: number): number {
  return P0_PRESSURE * (tempTankK / T0_KELVIN);
}

/** Valve fuel burn efficiency multiplier per tier (Mk.I .. Mk.IV) */
export function getValveEfficiency(tier: number): number {
  return 1 + Math.max(0, tier - 1) * 0.25;
}

export function createInitialPhysicsState(): GasPhysicsState {
  const tempEnvK = 350;
  const tempTankK = 310;
  return {
    x: 180,
    y: 340,
    vx: BASE_FORWARD_SPEED,
    vy: 0,
    tempEnvK,
    volumeM3: computeEnvelopeVolume(tempEnvK),
    tempTankK,
    pressureKPa: computeTankPressure(tempTankK),
    ambientTempK: 295,
    inColdFront: false,
    downdraftForce: 0,
    windX: 0,
    fuel: 100,
    valveTier: 1,
    burnerOn: false,
    venting: false,
    trimInput: 0,
  };
}

export function stepGasPhysics(
  state: GasPhysicsState,
  inputs: ControlInputs,
  zones: ZoneDef[],
  dt: number
): { ruptured: boolean; outOfFuelAndGrounded: boolean } {
  // 1. Sample environmental zones at current X
  // Base ambient temperature cools gently with altitude (higher = smaller y = cooler)
  const altitudeRatio = Math.max(0, Math.min(1, (WORLD_HEIGHT - state.y) / WORLD_HEIGHT));
  let ambientTempK = 296 - altitudeRatio * 18;
  let inColdFront = false;
  let downdraftForce = 0;
  let windX = 0;

  for (let i = 0; i < zones.length; i++) {
    const z = zones[i];
    if (state.x >= z.xStart && state.x <= z.xEnd) {
      if (z.kind === 'cold_front') {
        inColdFront = true;
        ambientTempK = Math.min(ambientTempK, z.ambientTempK ?? 232);
        downdraftForce = Math.max(downdraftForce, z.downdraft ?? 155);
      } else if (z.kind === 'gale') {
        windX += z.windX ?? 0;
      }
    }
  }

  state.ambientTempK = ambientTempK;
  state.inColdFront = inColdFront;
  state.downdraftForce = downdraftForce;
  state.windX = windX;
  state.trimInput = inputs.trim;

  const canBurn = inputs.burner && state.fuel > 0 && !inputs.vent;
  state.burnerOn = canBurn;
  state.venting = inputs.vent;

  const efficiency = getValveEfficiency(state.valveTier);

  // 2. Thermodynamics: Envelope (Charles's Law) & Rigid Reserve Tank (Gay-Lussac's Law)
  if (canBurn) {
    // Burner heats the balloon envelope
    state.tempEnvK += 56 * dt;
    // Consume propane inversely proportional to upgraded valve efficiency
    const fuelDrain = (4.8 / efficiency) * dt;
    state.fuel = Math.max(0, state.fuel - fuelDrain);

    // Sustained burning conducts/radiates heat into the rigid reserve canisters
    const tankHeatRate = 48 / (1 + (state.valveTier - 1) * 0.1);
    state.tempTankK += tankHeatRate * dt;
  } else {
    // Rigid tank dissipates heat when burner is pulsed off (faster in cold alpine air)
    const tankCoolCoeff = inColdFront ? 0.62 : 0.38;
    state.tempTankK -= (state.tempTankK - ambientTempK) * tankCoolCoeff * dt;
  }

  // Emergency Pressure Vent: rapidly bleeds rigid canister heat/pressure at small lift/fuel cost
  if (inputs.vent) {
    state.tempTankK -= 135 * dt;
    state.tempEnvK -= 26 * dt;
    state.fuel = Math.max(0, state.fuel - 1.2 * dt);
  }

  // Envelope naturally cools toward ambient air temperature (Newton's law of cooling)
  const envCoolCoeff = inColdFront ? 0.36 : 0.145;
  state.tempEnvK -= (state.tempEnvK - ambientTempK) * envCoolCoeff * dt;

  // Clamp physical temperature bounds
  state.tempEnvK = Math.max(T_ENV_MIN, Math.min(T_ENV_MAX, state.tempEnvK));
  state.tempTankK = Math.max(T_TANK_MIN, state.tempTankK);

  // Apply Gas Laws directly
  state.volumeM3 = computeEnvelopeVolume(state.tempEnvK);
  state.pressureKPa = computeTankPressure(state.tempTankK);

  // 3. Kinematics (Buoyancy Lift + Downdraft + Alpine Gales + Trim)
  // Positive (volumeM3 - V_NEUTRAL) creates upward lift (negative vy in screen coords)
  const liftAccel = (state.volumeM3 - V_NEUTRAL) * 14.2;
  state.vy += (-liftAccel + downdraftForce) * dt;
  // Smooth aerodynamic vertical damping
  state.vy *= Math.exp(-2.15 * dt);
  state.vy = Math.max(-245, Math.min(265, state.vy));

  // Horizontal speed: base rally drift + horizontal trim + alpine gale wind
  const targetVx = Math.max(62, Math.min(290, BASE_FORWARD_SPEED + inputs.trim * 88 + windX));
  state.vx += (targetVx - state.vx) * Math.min(1, dt * 4.5);

  state.x += state.vx * dt;
  state.y += state.vy * dt;

  // Soft upper sky ceiling (stratosphere buoyancy cap)
  if (state.y < 64) {
    state.y = 64;
    if (state.vy < 0) state.vy *= 0.25;
  }

  // Check Gay-Lussac's Law canister rupture
  const ruptured = state.pressureKPa >= P_REDLINE_KPA;

  // Check valley floor touch / out of fuel
  let outOfFuelAndGrounded = false;
  if (state.y >= WORLD_HEIGHT - 56) {
    if (state.fuel <= 0.1) {
      outOfFuelAndGrounded = true;
    } else {
      // Gentle bounce off grassy meadow if still has fuel, though peaks still crash
      state.y = WORLD_HEIGHT - 56;
      if (state.vy > 0) state.vy = -35;
    }
  }

  return { ruptured, outOfFuelAndGrounded };
}
