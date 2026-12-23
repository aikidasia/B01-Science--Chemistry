import { RoadZoneState, SoluteDef, SoluteId } from './types';

/** Water's freezing point depression constant (cryoscopic constant), °C·kg/mol */
export const KF_WATER = 1.86;

export const SOLUTES: Record<SoluteId, SoluteDef> = {
  sugar: {
    id: 'sugar',
    name: 'Sugar',
    formula: 'C₁₂H₂₂O₁₁',
    label: 'Sugar (Sucrose)',
    vanTHoff: 1,
    doseMolality: 2.5,
    maxDeltaTf: 6.2,
    cost: 40,
    tonsPerDose: 1.0,
    colorHex: '#facc15',
    colorInt: 0xfacc15,
    blackIceBonus: false,
    shortNote: 'Nonelectrolyte (i=1). Budget pick for mild frosts down to −4.7°C.',
  },
  nacl: {
    id: 'nacl',
    name: 'NaCl',
    formula: 'Na⁺ + Cl⁻',
    label: 'NaCl (Rock Salt)',
    vanTHoff: 2,
    doseMolality: 2.5,
    maxDeltaTf: 11.5,
    cost: 75,
    tonsPerDose: 1.0,
    colorHex: '#38bdf8',
    colorInt: 0x38bdf8,
    blackIceBonus: false,
    shortNote: 'Splits into 2 ions (i=2). Reliable workhorse down to −9.3°C.',
  },
  cacl2: {
    id: 'cacl2',
    name: 'CaCl₂',
    formula: 'Ca²⁺ + 2Cl⁻',
    label: 'CaCl₂ (Calcium Chloride)',
    vanTHoff: 3,
    doseMolality: 2.5,
    maxDeltaTf: 18.0,
    cost: 120,
    tonsPerDose: 1.0,
    colorHex: '#fb923c',
    colorInt: 0xfb923c,
    blackIceBonus: false,
    shortNote: 'Splits into 3 ions (i=3)! Melts deep mountain freezes down to −14.0°C.',
  },
  mgcl2: {
    id: 'mgcl2',
    name: 'MgCl₂',
    formula: 'Mg²⁺ + 2Cl⁻',
    label: 'MgCl₂ (Fast Brine)',
    vanTHoff: 3,
    doseMolality: 3.3,
    maxDeltaTf: 22.5,
    cost: 165,
    tonsPerDose: 1.0,
    colorHex: '#c084fc',
    colorInt: 0xc084fc,
    blackIceBonus: true,
    shortNote: 'Concentrated i=3 brine! Crushes −18°C Black Ice emergencies fast.',
  },
};

export const SOLUTE_LIST: SoluteDef[] = [
  SOLUTES.sugar,
  SOLUTES.nacl,
  SOLUTES.cacl2,
  SOLUTES.mgcl2,
];

/** ΔTf = i · Kf · m */
export function calcDoseDeltaTf(solute: SoluteDef): number {
  return solute.vanTHoff * KF_WATER * solute.doseMolality;
}

/** Predict the new effective freezing point (°C) if one dose of solute is spread on zone */
export function predictEffectiveTfAfterDose(zone: RoadZoneState, solute: SoluteDef): number {
  const doseDrop = calcDoseDeltaTf(solute);
  // Existing brine contributes partial residual plus new dose, capped at solute's eutectic limit
  const combined = Math.min(
    Math.max(zone.effectiveDeltaTf + doseDrop * 0.7, doseDrop),
    Math.max(zone.effectiveDeltaTf, solute.maxDeltaTf)
  );
  return -combined;
}

/** Check whether spreading one dose of solute will melt the zone at its current roadTemp */
export function willSoluteMeltZone(zone: RoadZoneState, solute: SoluteDef): boolean {
  const nextTf = predictEffectiveTfAfterDose(zone, solute);
  // Black ice requires either i=3 or dropping effective Tf at least 1.5°C below roadTemp
  if (zone.isBlackIce) {
    if (solute.vanTHoff < 3) return false;
    return nextTf < zone.roadTemp - 0.5;
  }
  return nextTf < zone.roadTemp - 0.1;
}

/** Determine the most budget-optimal solute that still melts the zone */
export function getOptimalSolute(tempC: number, isBlackIce: boolean): SoluteId {
  if (isBlackIce) {
    return tempC <= -13.5 ? 'mgcl2' : 'cacl2';
  }
  if (tempC > -4.5) return 'sugar';
  if (tempC > -9.1) return 'nacl';
  if (tempC > -13.8) return 'cacl2';
  return 'mgcl2';
}

export function formatFormulaBar(solute: SoluteDef): string {
  const dt = calcDoseDeltaTf(solute);
  return `ΔT_f = i·K_f·m = ${solute.vanTHoff} × ${KF_WATER.toFixed(2)} × ${solute.doseMolality.toFixed(1)} = ${dt.toFixed(1)}°C  (T_f → −${dt.toFixed(1)}°C)`;
}
