import { DosingOutcome, ReagentType, StationConfig, StationState } from './types';

export const TARGET_PH_MIN = 6.8;
export const TARGET_PH_MAX = 7.4;
export const TARGET_PH_IDEAL = 7.1;
export const TARGET_DO_MIN = 7.0;
export const TARGET_METALS_MAX = 0.5;
export const TARGET_TEMP_MAX = 22.0;

/**
 * World coordinate layout (isometric river flowing NW -> SE through Valley,
 * then branching east/southeast into the massive unlockable Delta Region).
 */
export const STATION_CONFIGS: StationConfig[] = [
  // === VALLEY PHASE (5 STATIONS) ===
  {
    id: 'headwaters',
    name: 'Headwaters Spill',
    region: 'valley',
    x: 260,
    y: 230,
    flowRate: 10,
    downstreamIds: ['gorge'],
    initial: { ph: 2.9, doLevel: 4.8, metals: 7.2, temp: 27.5 },
    spillSource: { phBias: -0.055, metalsRate: 0.08, tempRate: 0.06, doDrain: 0.04 },
  },
  {
    id: 'gorge',
    name: 'Upper Gorge',
    region: 'valley',
    x: 540,
    y: 355,
    flowRate: 12,
    downstreamIds: ['town'],
    initial: { ph: 4.4, doLevel: 5.8, metals: 4.6, temp: 25.0 },
    spillSource: { phBias: -0.02, metalsRate: 0.03, tempRate: 0.03, doDrain: 0.02 },
  },
  {
    id: 'town',
    name: 'Town Intake',
    region: 'valley',
    x: 840,
    y: 445,
    flowRate: 15,
    downstreamIds: ['marsh'],
    initial: { ph: 5.5, doLevel: 6.1, metals: 2.9, temp: 23.8 },
  },
  {
    id: 'marsh',
    name: 'Marshlands',
    region: 'valley',
    x: 1120,
    y: 590,
    flowRate: 18,
    downstreamIds: ['mouth'],
    initial: { ph: 9.2, doLevel: 4.6, metals: 2.4, temp: 24.5 },
    spillSource: { phBias: 0.045, metalsRate: 0.025, tempRate: 0.03, doDrain: 0.045 },
  },
  {
    id: 'mouth',
    name: 'River Mouth',
    region: 'valley',
    x: 1410,
    y: 710,
    flowRate: 20,
    downstreamIds: ['estuary_n', 'smelter_canal'],
    initial: { ph: 6.1, doLevel: 5.2, metals: 3.1, temp: 25.5 },
  },

  // === UNLOCKABLE DELTA REGION (3 ESTUARY STATIONS) ===
  {
    id: 'estuary_n',
    name: 'North Estuary Outfall',
    region: 'delta',
    x: 1790,
    y: 520,
    flowRate: 22,
    downstreamIds: ['delta_reef'],
    initial: { ph: 10.6, doLevel: 3.9, metals: 7.5, temp: 30.0 },
    spillSource: { phBias: 0.065, metalsRate: 0.085, tempRate: 0.08, doDrain: 0.05 },
  },
  {
    id: 'smelter_canal',
    name: 'Smelter Canal',
    region: 'delta',
    x: 1810,
    y: 860,
    flowRate: 20,
    downstreamIds: ['delta_reef'],
    initial: { ph: 2.5, doLevel: 3.6, metals: 9.2, temp: 32.5 },
    spillSource: { phBias: -0.07, metalsRate: 0.095, tempRate: 0.095, doDrain: 0.055 },
  },
  {
    id: 'delta_reef',
    name: 'Delta Reef Sanctuary',
    region: 'delta',
    x: 2190,
    y: 690,
    flowRate: 26,
    downstreamIds: [],
    initial: { ph: 5.8, doLevel: 4.9, metals: 4.2, temp: 26.8 },
  },
];

export function createInitialStations(): StationState[] {
  return STATION_CONFIGS.map((cfg) => {
    const st: StationState = {
      ...cfg,
      params: { ...cfg.initial },
      health: 50,
      stabilized: false,
      stabilizeTimer: 0,
      turbines: 0,
      hasDam: false,
      settledSludge: 0,
      sourceActive: cfg.spillSource ? 1.0 : 0,
      alertCooldown: 0,
    };
    st.health = computeStationHealth(st);
    return st;
  });
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function computeStationHealth(st: StationState): number {
  const { ph, doLevel, metals, temp } = st.params;

  // pH score (0..100): ideal 6.8..7.4
  let phDev = 0;
  if (ph < TARGET_PH_MIN) phDev = TARGET_PH_MIN - ph;
  else if (ph > TARGET_PH_MAX) phDev = ph - TARGET_PH_MAX;
  const phScore = clamp(100 - phDev * 24, 0, 100);

  // DO score (0..100): ideal >= 7.0
  const doDeficit = Math.max(0, TARGET_DO_MIN - doLevel);
  const doScore = clamp(100 - doDeficit * 22, 0, 100);

  // Metals score (0..100): ideal <= 0.5 ppm
  const metalExcess = Math.max(0, metals - TARGET_METALS_MAX);
  const metalScore = clamp(100 - metalExcess * 15, 0, 100);

  // Thermal score (0..100): ideal <= 22°C
  const tempExcess = Math.max(0, temp - TARGET_TEMP_MAX);
  const tempScore = clamp(100 - tempExcess * 9.5, 0, 100);

  return Math.round(phScore * 0.34 + doScore * 0.22 + metalScore * 0.26 + tempScore * 0.18);
}

export function isStationInHealthyTargets(st: StationState): boolean {
  const { ph, doLevel, metals, temp } = st.params;
  return (
    ph >= TARGET_PH_MIN - 0.15 &&
    ph <= TARGET_PH_MAX + 0.15 &&
    doLevel >= TARGET_DO_MIN - 0.2 &&
    metals <= TARGET_METALS_MAX + 0.25 &&
    temp <= TARGET_TEMP_MAX + 0.6
  );
}

/**
 * Required stoichiometric dose in moles for neutralization:
 * - NaOH (1:1 H+ : OH-): Flow * |7.1 - pH| * 1.0
 * - H2SO4 (diprotic 2 H+ per mol): Flow * |pH - 7.1| * 0.5
 */
export function getRequiredNeutralizeDose(st: StationState, reagent: 'base' | 'acid'): number {
  const diff = reagent === 'base' ? Math.max(0, TARGET_PH_IDEAL - st.params.ph) : Math.max(0, st.params.ph - TARGET_PH_IDEAL);
  const ratio = reagent === 'base' ? 1.0 : 0.5;
  return Math.round(st.flowRate * diff * ratio);
}

/**
 * Required stoichiometric dose in moles for heavy-metal precipitation (Na2S):
 * Flow * Metals(ppm) * 0.8
 */
export function getRequiredPrecipDose(st: StationState): number {
  return Math.round(st.flowRate * Math.max(0, st.params.metals - 0.2) * 0.8);
}

/**
 * Applies a stoichiometric chemical dose to a station and returns feedback.
 * Under-dosing leaves toxins; over-dosing swings river pH to the opposite extreme!
 */
export function applyStoichiometricDose(
  st: StationState,
  reagent: ReagentType,
  doseMol: number
): DosingOutcome {
  if (reagent === 'base' || reagent === 'acid') {
    const needsBase = st.params.ph < TARGET_PH_MIN;
    const needsAcid = st.params.ph > TARGET_PH_MAX;

    if ((reagent === 'base' && needsAcid) || (reagent === 'acid' && needsBase)) {
      // Wrong reagent pushes pH even further in the wrong direction!
      const ratio = reagent === 'base' ? 1.0 : 0.5;
      const pHShift = (doseMol / (st.flowRate * ratio)) * (reagent === 'base' ? 1 : -1);
      st.params.ph = clamp(st.params.ph + pHShift, 1.2, 13.0);
      st.health = computeStationHealth(st);
      return {
        quality: 'wrong_reagent',
        requiredDose: 0,
        appliedDose: doseMol,
        message:
          reagent === 'base'
            ? `WRONG REAGENT! Adding NaOH to alkaline water spiked pH to ${st.params.ph.toFixed(1)}!`
            : `WRONG REAGENT! Adding H₂SO₄ to acidic water dropped pH to ${st.params.ph.toFixed(1)}!`,
        scoreDelta: -40,
      };
    }

    const req = Math.max(1, getRequiredNeutralizeDose(st, reagent));
    const ratio = reagent === 'base' ? 1.0 : 0.5;
    const deltaPh = doseMol / (st.flowRate * ratio);
    const direction = reagent === 'base' ? 1 : -1;

    // Apply exact stoichiometric pH shift (over-dosing literally overshoots past 7.1!)
    st.params.ph = clamp(st.params.ph + direction * deltaPh, 1.4, 12.8);

    const accuracyRatio = doseMol / req;

    // Dampen active spill leak when station is actively neutralized near target
    if (accuracyRatio >= 0.75 && accuracyRatio <= 1.25) {
      st.sourceActive = Math.max(0.06, st.sourceActive * 0.42);
    }

    st.health = computeStationHealth(st);

    if (accuracyRatio >= 0.82 && accuracyRatio <= 1.18) {
      return {
        quality: 'optimal',
        requiredDose: req,
        appliedDose: doseMol,
        message: `OPTIMAL STOICHIOMETRY! ${st.name} pH stabilized at ${st.params.ph.toFixed(1)} (+150)`,
        scoreDelta: 150,
      };
    } else if (accuracyRatio < 0.82) {
      return {
        quality: 'underdose',
        requiredDose: req,
        appliedDose: doseMol,
        message: `UNDER-DOSED (${doseMol}/${req} mol). Residual toxins still flowing downstream!`,
        scoreDelta: 35,
      };
    } else {
      const swungTo = reagent === 'base' ? 'ALKALINE' : 'ACIDIC';
      return {
        quality: 'overdose',
        requiredDose: req,
        appliedDose: doseMol,
        message: `OVER-DOSED (${doseMol}/${req} mol)! River pH swung ${swungTo} to ${st.params.ph.toFixed(1)}!`,
        scoreDelta: -30,
      };
    }
  } else {
    // Precipitant Na2S
    const req = Math.max(1, getRequiredPrecipDose(st));
    const removedPpm = Math.min(st.params.metals, doseMol / (st.flowRate * 0.8));
    st.params.metals = clamp(st.params.metals - removedPpm, 0, 15);
    st.settledSludge += removedPpm * 0.6;

    const accuracyRatio = doseMol / req;
    if (accuracyRatio >= 0.75) {
      st.sourceActive = Math.max(0.06, st.sourceActive * 0.55);
    }

    if (accuracyRatio > 1.3) {
      // Excess sulfide exerts chemical oxygen demand (slight DO drop)
      const excess = (accuracyRatio - 1.3) * 1.4;
      st.params.doLevel = clamp(st.params.doLevel - excess, 1.0, 11.0);
      st.health = computeStationHealth(st);
      return {
        quality: 'overdose',
        requiredDose: req,
        appliedDose: doseMol,
        message: `OVER-DOSED Na₂S! Metals precipitated, but excess sulfide lowered O₂!`,
        scoreDelta: -15,
      };
    }

    st.health = computeStationHealth(st);
    if (accuracyRatio >= 0.8 && accuracyRatio <= 1.3) {
      return {
        quality: 'optimal',
        requiredDose: req,
        appliedDose: doseMol,
        message: `PRECIPITATION COMPLETE! Heavy metals bound at ${st.name} (+130)`,
        scoreDelta: 130,
      };
    }
    return {
      quality: 'underdose',
      requiredDose: req,
      appliedDose: doseMol,
      message: `PARTIAL PRECIPITATION (${doseMol}/${req} mol). Heavy metals remain at ${st.params.metals.toFixed(1)} ppm.`,
      scoreDelta: 30,
    };
  }
}

/**
 * Advances river chemistry & downstream contaminant transport by dt seconds.
 */
export function stepWatershedSimulation(
  stations: StationState[],
  dt: number,
  deltaUnlocked: boolean
): { newlyStabilized: StationState[]; dangerAlerts: StationState[] } {
  const byId = new Map<string, StationState>();
  for (const s of stations) byId.set(s.id, s);

  const newlyStabilized: StationState[] = [];
  const dangerAlerts: StationState[] = [];

  for (const st of stations) {
    if (st.region === 'delta' && !deltaUnlocked) continue;

    // 1. Active industrial spill seepage (decays as player treats & dams the station)
    if (st.spillSource && st.sourceActive > 0.01) {
      const k = st.sourceActive * dt;
      st.params.ph = clamp(st.params.ph + st.spillSource.phBias * k, 1.5, 12.6);
      st.params.metals = clamp(st.params.metals + st.spillSource.metalsRate * k, 0, 14);
      st.params.temp = clamp(st.params.temp + st.spillSource.tempRate * k, 16, 39);
      st.params.doLevel = clamp(st.params.doLevel - st.spillSource.doDrain * k, 1.2, 11.0);
    }

    // 2. Deployed Aeration Turbines boost DO and cool thermal plumes
    if (st.turbines > 0) {
      st.params.doLevel = clamp(st.params.doLevel + st.turbines * 0.55 * dt, 0, 10.2);
      if (st.params.temp > 19.0) {
        st.params.temp = Math.max(19.0, st.params.temp - st.turbines * 0.45 * dt);
      }
      st.sourceActive = Math.max(0.03, st.sourceActive - 0.015 * st.turbines * dt);
    }

    // 3. Deployed Filtration Dam / Cooling Baffle settles sludge, scrubs metals, cools water
    if (st.hasDam) {
      st.settledSludge = Math.max(0, st.settledSludge - 0.6 * dt);
      if (st.params.metals > 0.15) {
        st.params.metals = Math.max(0.15, st.params.metals - 0.24 * dt);
      }
      if (st.params.temp > 18.8) {
        st.params.temp = Math.max(18.8, st.params.temp - 0.58 * dt);
      }
      st.sourceActive = Math.max(0.02, st.sourceActive - 0.02 * dt);
    }

    // 4. Natural gentle river recovery toward ambient equilibrium
    st.params.temp += (19.5 - st.params.temp) * 0.008 * dt;
    // Thermal pollution reduces oxygen solubility
    if (st.params.temp > 25.0) {
      st.params.doLevel = clamp(st.params.doLevel - (st.params.temp - 25.0) * 0.012 * dt, 1.2, 10.5);
    } else if (st.params.doLevel < 7.8) {
      st.params.doLevel = clamp(st.params.doLevel + 0.028 * dt, 1.2, 10.5);
    }

    // 5. Downstream transport to next station(s)
    const blockFactor = st.hasDam ? 0.28 : 1.0; // Filtration dam blocks ~72% downstream contamination
    for (const nextId of st.downstreamIds) {
      const next = byId.get(nextId);
      if (!next) continue;
      if (next.region === 'delta' && !deltaUnlocked) continue;

      const flowMix = 0.032 * blockFactor * dt;

      // Acid/base plume propagates downstream if upstream is out of range
      if (st.params.ph < TARGET_PH_MIN || st.params.ph > TARGET_PH_MAX) {
        next.params.ph = clamp(next.params.ph + (st.params.ph - next.params.ph) * flowMix * 0.85, 1.5, 12.6);
      }
      if (st.params.metals > TARGET_METALS_MAX) {
        next.params.metals = clamp(
          next.params.metals + Math.max(0, st.params.metals - next.params.metals) * flowMix * 0.9,
          0,
          14
        );
      }
      if (st.params.temp > TARGET_TEMP_MAX) {
        next.params.temp = clamp(
          next.params.temp + Math.max(0, st.params.temp - next.params.temp) * flowMix * 0.8,
          16,
          38
        );
      }
      if (st.params.doLevel < 5.2) {
        next.params.doLevel = clamp(next.params.doLevel - 0.03 * blockFactor * dt, 1.2, 10.5);
      }
    }

    // 6. Health & stabilization tracking
    st.health = computeStationHealth(st);
    const healthyNow = isStationInHealthyTargets(st) && st.health >= 82;

    if (healthyNow) {
      st.stabilizeTimer += dt;
      if (!st.stabilized && st.stabilizeTimer >= 2.0) {
        st.stabilized = true;
        st.sourceActive = 0; // Leak sealed once station stabilized!
        newlyStabilized.push(st);
      }
    } else {
      st.stabilizeTimer = Math.max(0, st.stabilizeTimer - dt * 0.6);
      // If a stabilized station gets severely re-contaminated (< 55 health), lose stabilized badge
      if (st.stabilized && st.health < 55) {
        st.stabilized = false;
      }
    }

    if (st.alertCooldown > 0) st.alertCooldown -= dt;
    if (st.health < 38 && st.alertCooldown <= 0) {
      st.alertCooldown = 14;
      dangerAlerts.push(st);
    }
  }

  return { newlyStabilized, dangerAlerts };
}

/**
 * Dynamic water-color health gradient:
 * 75..100 -> vibrant clear teal/blue (#16c2cf)
 * 40..74  -> stressed yellow-green (#88a832)
 * 0..39   -> murky brown (#5e4429)
 */
export function getWaterColorHex(health: number): number {
  const h = clamp(health, 0, 100);
  let r: number;
  let g: number;
  let b: number;

  if (h >= 55) {
    const t = (h - 55) / 45; // 0 = yellow-green, 1 = vibrant teal
    r = Math.round(136 + (22 - 136) * t);
    g = Math.round(168 + (196 - 168) * t);
    b = Math.round(52 + (208 - 52) * t);
  } else {
    const t = h / 55; // 0 = murky brown, 1 = yellow-green
    r = Math.round(92 + (136 - 92) * t);
    g = Math.round(67 + (168 - 67) * t);
    b = Math.round(40 + (52 - 40) * t);
  }
  return (r << 16) | (g << 8) | b;
}

export function getHealthBadgeColor(health: number): string {
  if (health >= 78) return '#34d399';
  if (health >= 45) return '#fbbf24';
  return '#f87171';
}
