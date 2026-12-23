import {
  DiveMission,
  GasKey,
  GasMix,
  GasStatus,
  PartialPressures,
  SafetyAssessment,
} from './types';

export const MIN_SAFE_PO2 = 0.21;
export const SEVERE_HYPOXIA_PO2 = 0.16;
export const STANDARD_MAX_PO2 = 1.40;
export const BOOST_MAX_PO2 = 1.20;
export const MAX_SAFE_PN2 = 3.20;
export const BOOST_PRESSURE_SURGE = 0.35;
export const PURGE_PENALTY = 50;

export interface GasPreset {
  id: string;
  label: string;
  shortDesc: string;
  mix: GasMix;
}

export const GAS_PRESETS: GasPreset[] = [
  { id: 'air', label: 'AIR', shortDesc: '21/79/0', mix: { o2: 21, n2: 79, he: 0 } },
  { id: 'nitrox', label: 'NITROX 32', shortDesc: '32/68/0', mix: { o2: 32, n2: 68, he: 0 } },
  { id: 'trimix', label: 'TRIMIX', shortDesc: '18/32/50', mix: { o2: 18, n2: 32, he: 50 } },
  { id: 'heliox', label: 'HELIOX 15', shortDesc: '15/0/85', mix: { o2: 15, n2: 0, he: 85 } },
];

export const MISSIONS: DiveMission[] = [
  {
    id: 1,
    name: 'Reef Beacon',
    depthM: 15,
    zoneName: 'Sunlit Shallows',
    brief: 'Standard Air or Nitrox 32 keeps P_O2 in the safe zone.',
    recommendedHeMax: 15,
    baseReward: 200,
  },
  {
    id: 2,
    name: 'Kelp Trench',
    depthM: 30,
    zoneName: 'Twilight Shelf',
    brief: '4.0 atm ambient pressure. Watch P_N2 near the 3.20 atm narcosis limit.',
    recommendedHeMax: 35,
    baseReward: 300,
  },
  {
    id: 3,
    name: 'Sunken Hull',
    depthM: 45,
    zoneName: 'Mesopelagic Drop',
    brief: '5.5 atm pressure! Replace excess N2 with inert Helium to avoid narcosis.',
    recommendedHeMax: 60,
    baseReward: 400,
  },
  {
    id: 4,
    name: 'Thermal Vent',
    depthM: 60,
    zoneName: 'Midnight Ridge',
    brief: '7.0 atm! Lower O2 below 20% to prevent oxygen toxicity and trim N2.',
    recommendedHeMax: 75,
    baseReward: 500,
  },
  {
    id: 5,
    name: 'Abyssal Cable',
    depthM: 80,
    zoneName: 'Bathyal Trench',
    brief: '9.0 atm extreme pressure. Blend a precision Heliox or Trimix tank.',
    recommendedHeMax: 88,
    baseReward: 650,
  },
  {
    id: 6,
    name: 'Hadal Capsule',
    depthM: 100,
    zoneName: 'Abyssal Floor',
    brief: '11.0 atm! Keep O2 ≤ 12% and N2 ≤ 29% for a clean deep-sea rescue.',
    recommendedHeMax: 92,
    baseReward: 850,
  },
];

export function getMission(index: number): DiveMission {
  if (index < MISSIONS.length) {
    return MISSIONS[index];
  }
  const extra = index - MISSIONS.length + 1;
  const depths = [55, 70, 85, 95, 110, 120];
  const depthM = depths[(extra - 1) % depths.length];
  return {
    id: index + 1,
    name: `Deep Rescue #${index + 1}`,
    depthM,
    zoneName: depthM >= 90 ? 'Hadal Zone' : 'Abyssal Zone',
    brief: `${(1 + depthM / 10).toFixed(1)} atm rescue call. Balance O2, N2, and He carefully.`,
    recommendedHeMax: 92,
    baseReward: 500 + Math.round(depthM * 5),
  };
}

export function clampInt(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

/**
 * Rebalances mole fractions so o2 + n2 + he === 100 exactly.
 * Changing O2 or He compensates via N2 first (preserving O2 when adjusting He).
 * Changing N2 compensates via He first (preserving O2 when adjusting N2).
 */
export function rebalanceMix(current: GasMix, changed: GasKey, targetPct: number): GasMix {
  const clamped = clampInt(targetPct, 0, 100);
  const next: GasMix = { ...current };
  const delta = clamped - current[changed];
  if (delta === 0) return next;

  next[changed] = clamped;

  const order: [GasKey, GasKey] =
    changed === 'o2'
      ? ['n2', 'he']
      : changed === 'he'
        ? ['n2', 'o2']
        : ['he', 'o2'];

  let remaining = -delta; // amount we must add to the other two gases
  for (const key of order) {
    if (remaining === 0) break;
    const prev = next[key];
    const updated = clampInt(prev + remaining, 0, 100);
    const applied = updated - prev;
    next[key] = updated;
    remaining -= applied;
  }

  // Final safety invariant check
  const sum = next.o2 + next.n2 + next.he;
  if (sum !== 100) {
    const fixKey = order[0];
    next[fixKey] = clampInt(next[fixKey] + (100 - sum), 0, 100);
  }
  return next;
}

export function normalizeMix(o2: number, n2: number, he: number): GasMix {
  const rawO2 = Math.max(0, o2);
  const rawN2 = Math.max(0, n2);
  const rawHe = Math.max(0, he);
  const total = rawO2 + rawN2 + rawHe;
  if (total <= 0) return { o2: 21, n2: 79, he: 0 };
  const pO2 = Math.round((rawO2 / total) * 100);
  const pN2 = Math.round((rawN2 / total) * 100);
  const pHe = 100 - pO2 - pN2;
  if (pHe < 0) {
    return { o2: pO2, n2: 100 - pO2, he: 0 };
  }
  return { o2: pO2, n2: pN2, he: pHe };
}

export function calcTotalPressure(depthM: number, hybridBoost: boolean): number {
  const ambient = 1 + Math.max(0, depthM) / 10;
  return hybridBoost ? ambient + BOOST_PRESSURE_SURGE : ambient;
}

export function calcPartialPressures(
  mix: GasMix,
  depthM: number,
  hybridBoost: boolean,
  transientO2Spike = 0
): PartialPressures {
  const boostPressureAdd = hybridBoost ? BOOST_PRESSURE_SURGE : 0;
  const pTotal = 1 + Math.max(0, depthM) / 10 + boostPressureAdd;
  const xO2 = mix.o2 / 100;
  const xN2 = mix.n2 / 100;
  const xHe = mix.he / 100;
  return {
    pTotal,
    pO2: xO2 * pTotal + transientO2Spike,
    pN2: xN2 * pTotal,
    pHe: xHe * pTotal,
    boostPressureAdd,
  };
}

export function classifyMixName(mix: GasMix): string {
  if (mix.he === 0) {
    if (mix.o2 >= 20 && mix.o2 <= 22) return 'Standard Air';
    if (mix.o2 > 22) return `Nitrox ${mix.o2}`;
    return 'Hypoxic Air';
  }
  if (mix.n2 === 0) {
    return `Heliox ${mix.o2}/${mix.he}`;
  }
  return `Trimix ${mix.o2}/${mix.he}`;
}

export function evaluateSafety(
  mix: GasMix,
  depthM: number,
  hybridBoost: boolean,
  recommendedHeMax = 90,
  transientO2Spike = 0
): SafetyAssessment {
  const pressures = calcPartialPressures(mix, depthM, hybridBoost, transientO2Spike);
  const maxSafePo2 = hybridBoost ? BOOST_MAX_PO2 : STANDARD_MAX_PO2;
  const minSafePo2 = MIN_SAFE_PO2;
  const maxSafePn2 = MAX_SAFE_PN2;

  const warnings: string[] = [];
  let o2Status: GasStatus = 'safe';
  let n2Status: GasStatus = 'safe';
  let primaryFailure: string | null = null;

  if (pressures.pO2 < SEVERE_HYPOXIA_PO2) {
    o2Status = 'hypoxia';
    const msg = `SEVERE HYPOXIA: P_O2 = ${pressures.pO2.toFixed(2)} atm (< ${minSafePo2.toFixed(2)} atm)`;
    warnings.push(msg);
    primaryFailure = msg;
  } else if (pressures.pO2 < minSafePo2 - 0.0005) {
    o2Status = 'hypoxia';
    const msg = `HYPOXIA RISK: P_O2 = ${pressures.pO2.toFixed(2)} atm (< ${minSafePo2.toFixed(2)} atm)`;
    warnings.push(msg);
    primaryFailure = msg;
  } else if (pressures.pO2 > maxSafePo2 + 0.0005) {
    o2Status = 'toxicity';
    const msg = `OXYGEN TOXICITY: P_O2 = ${pressures.pO2.toFixed(2)} atm (> ${maxSafePo2.toFixed(2)} atm)`;
    warnings.push(msg);
    primaryFailure = msg;
  }

  if (pressures.pN2 > maxSafePn2 + 0.0005) {
    n2Status = 'narcosis';
    const msg = `NITROGEN NARCOSIS: P_N2 = ${pressures.pN2.toFixed(2)} atm (> ${maxSafePn2.toFixed(2)} atm)`;
    warnings.push(msg);
    if (!primaryFailure) primaryFailure = msg;
  }

  const isSafe = warnings.length === 0;

  let efficiencyStars = 0;
  if (isSafe) {
    efficiencyStars = 1;
    // Good O2 breathing comfort (0.40 - 1.25 atm) earns 2nd star
    if (pressures.pO2 >= 0.35 && pressures.pO2 <= maxSafePo2 - 0.05) {
      efficiencyStars = 2;
    }
    // Smart helium economy or bold safe Hybrid Boost earns 3rd star
    if (mix.he <= recommendedHeMax || hybridBoost) {
      efficiencyStars = Math.min(3, efficiencyStars + 1);
    }
  }

  return {
    pressures,
    o2Status,
    n2Status,
    heStatus: 'safe',
    maxSafePo2,
    minSafePo2,
    maxSafePn2,
    isSafe,
    warnings,
    primaryFailure,
    efficiencyStars,
    mixLabel: classifyMixName(mix),
  };
}

/**
 * Computes the depth (in meters) at which an unsafe mix first crosses
 * a dangerous threshold during descent so the abort animation feels physical.
 */
export function computeAbortDepth(
  mix: GasMix,
  targetDepthM: number,
  hybridBoost: boolean
): number {
  const maxPo2 = hybridBoost ? BOOST_MAX_PO2 : STANDARD_MAX_PO2;
  const boostAdd = hybridBoost ? BOOST_PRESSURE_SURGE : 0;
  const targetEval = evaluateSafety(mix, targetDepthM, hybridBoost);

  if (targetEval.o2Status === 'hypoxia') {
    // Fails early near the top or mid-descent if O2 is too low even at target
    return Math.max(4, Math.min(targetDepthM * 0.45, 18));
  }

  let failDepth = targetDepthM;

  if (mix.o2 > 0) {
    const pTox = maxPo2 / (mix.o2 / 100);
    const dTox = (pTox - 1 - boostAdd) * 10;
    if (dTox < failDepth) failDepth = Math.max(5, dTox);
  }

  if (mix.n2 > 0) {
    const pNarc = MAX_SAFE_PN2 / (mix.n2 / 100);
    const dNarc = (pNarc - 1 - boostAdd) * 10;
    if (dNarc < failDepth) failDepth = Math.max(5, dNarc);
  }

  return Math.max(5, Math.min(targetDepthM, Math.round(failDepth)));
}
