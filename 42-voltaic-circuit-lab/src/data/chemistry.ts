import { CircuitStatus, MetalId, MetalSpec, OutpostLevel } from '../types';

export const OVERCLOCK_MULTIPLIER = 1.25;
export const AMBIENT_TEMP_C = 24;
export const OVERHEAT_WARN_C = 64;
export const OVERHEAT_TRIP_C = 100;

export const METALS: Record<MetalId, MetalSpec> = {
  Mg: {
    id: 'Mg',
    name: 'Magnesium',
    ionFormula: 'Mg²⁺',
    solutionFormula: 'MgSO₄(aq)',
    e0: -2.37,
    stripColor: 0xdbe4ec,
    stripHighlight: 0xf8fafc,
    stripDark: 0x8ea0b2,
    solutionColor: 0x99f6e4,
    solutionAlpha: 0.28,
    ionColor: 0xe2f8f5,
    oxidationHalf: 'Mg(s) → Mg²⁺(aq) + 2e⁻',
    reductionHalf: 'Mg²⁺(aq) + 2e⁻ → Mg(s)',
    fieldNote: 'Highly reactive alkaline-earth anode. Strongly negative E° produces huge cell voltages when paired with noble cathodes.',
  },
  Zn: {
    id: 'Zn',
    name: 'Zinc',
    ionFormula: 'Zn²⁺',
    solutionFormula: 'ZnSO₄(aq)',
    e0: -0.76,
    stripColor: 0x9fb3c8,
    stripHighlight: 0xd9e2ec,
    stripDark: 0x627d98,
    solutionColor: 0x7dd3fc,
    solutionAlpha: 0.30,
    ionColor: 0xbae6fd,
    oxidationHalf: 'Zn(s) → Zn²⁺(aq) + 2e⁻',
    reductionHalf: 'Zn²⁺(aq) + 2e⁻ → Zn(s)',
    fieldNote: 'Reliable field-standard anode. Forms the classic 1.10 V Daniell cell when paired with a Copper cathode.',
  },
  Fe: {
    id: 'Fe',
    name: 'Iron',
    ionFormula: 'Fe²⁺',
    solutionFormula: 'FeSO₄(aq)',
    e0: -0.44,
    stripColor: 0x6b7280,
    stripHighlight: 0x9ca3af,
    stripDark: 0x374151,
    solutionColor: 0x4ade80,
    solutionAlpha: 0.32,
    ionColor: 0x86efac,
    oxidationHalf: 'Fe(s) → Fe²⁺(aq) + 2e⁻',
    reductionHalf: 'Fe²⁺(aq) + 2e⁻ → Fe(s)',
    fieldNote: 'Pale sea-green Fe²⁺ solution. Bridges mid-range potentials between Zinc and Copper in portable field rigs.',
  },
  Cu: {
    id: 'Cu',
    name: 'Copper',
    ionFormula: 'Cu²⁺',
    solutionFormula: 'CuSO₄(aq)',
    e0: 0.34,
    stripColor: 0xd97742,
    stripHighlight: 0xfdba74,
    stripDark: 0x9a3412,
    solutionColor: 0x0284c7,
    solutionAlpha: 0.46,
    ionColor: 0x38bdf8,
    oxidationHalf: 'Cu(s) → Cu²⁺(aq) + 2e⁻',
    reductionHalf: 'Cu²⁺(aq) + 2e⁻ → Cu(s)',
    fieldNote: 'Distinctive azure CuSO₄ electrolyte. Plates bright metallic copper onto the cathode strip as Cu²⁺ ions are reduced.',
  },
  Ag: {
    id: 'Ag',
    name: 'Silver',
    ionFormula: 'Ag⁺',
    solutionFormula: 'AgNO₃(aq)',
    e0: 0.80,
    stripColor: 0xe5e7eb,
    stripHighlight: 0xffffff,
    stripDark: 0x9ca3af,
    solutionColor: 0xc4b5fd,
    solutionAlpha: 0.25,
    ionColor: 0xf1f5f9,
    oxidationHalf: 'Ag(s) → Ag⁺(aq) + e⁻',
    reductionHalf: 'Ag⁺(aq) + e⁻ → Ag(s)',
    fieldNote: 'Highest reduction potential in the kit (+0.80 V). Ideal cathode for high-voltage deep-field stations.',
  },
};

export const METAL_ORDER: MetalId[] = ['Mg', 'Zn', 'Fe', 'Cu', 'Ag'];

export const OUTPOST_LEVELS: OutpostLevel[] = [
  {
    id: 1,
    code: 'STN-01',
    name: 'Weather Beacon',
    equipmentLabel: 'METEOROLOGICAL BEACON',
    targetVoltage: 1.10,
    tolerance: 0.02,
    loadDuration: 6.5,
    heatRate: 5.5,
    requiresOverclock: false,
    description: 'Wire a classic Daniell galvanic cell to energize the ridge weather beacon.',
    hint: 'Need +1.10 V: pair Zn (−0.76 V) at Anode with Cu (+0.34 V) at Cathode.',
  },
  {
    id: 2,
    code: 'STN-02',
    name: 'Radio Relay',
    equipmentLabel: 'VHF TELEMETRY RELAY',
    targetVoltage: 1.56,
    tolerance: 0.02,
    loadDuration: 7.5,
    heatRate: 8.5,
    requiresOverclock: false,
    description: 'Boost cell potential to bring the valley radio repeater online. Tap the cooling fan if heat rises.',
    hint: 'Need +1.56 V: +0.80 − (−0.76) = +1.56 V (Zn Anode, Ag Cathode).',
  },
  {
    id: 3,
    code: 'STN-03',
    name: 'Seismic Sensor',
    equipmentLabel: 'CRUSTAL SEISMOGRAPH',
    targetVoltage: 1.93,
    tolerance: 0.02,
    loadDuration: 8.5,
    heatRate: 10.5,
    requiresOverclock: false,
    description: 'Power the fault-line seismograph. Completing this pair finishes all 5 Metal Data Notes!',
    hint: 'Need +1.93 V: −0.44 − (−2.37) = +1.93 V (Mg Anode, Fe Cathode).',
  },
  {
    id: 4,
    code: 'STN-04',
    name: 'Ice Core Drill',
    equipmentLabel: 'GLACIAL CORE MOTOR',
    targetVoltage: 2.71,
    tolerance: 0.02,
    loadDuration: 9.5,
    heatRate: 13.0,
    requiresOverclock: false,
    description: 'Heavy inductive load! Keep the cooling fan spinning to maintain steady ion migration.',
    hint: 'Need +2.71 V: +0.34 − (−2.37) = +2.71 V (Mg Anode, Cu Cathode).',
  },
  {
    id: 5,
    code: 'STN-05',
    name: 'Deep-Sea Sonar',
    equipmentLabel: 'ABYSSAL SONAR ARRAY',
    targetVoltage: 3.17,
    tolerance: 0.02,
    loadDuration: 10.0,
    heatRate: 15.0,
    requiresOverclock: false,
    description: 'Maximum standard single-cell potential required for the abyssal sonar buoy.',
    hint: 'Need +3.17 V: +0.80 − (−2.37) = +3.17 V (Mg Anode, Ag Cathode).',
  },
  {
    id: 6,
    code: 'STN-06',
    name: 'Aurora Core Array',
    equipmentLabel: 'OVERCLOCKED POLAR ARRAY',
    targetVoltage: 3.96,
    tolerance: 0.03,
    loadDuration: 11.0,
    heatRate: 19.5,
    requiresOverclock: true,
    description: 'Exceeds standard single-cell limits! Engage the unlocked OVERCLOCK ×1.25 circuit and manage thermal surge.',
    hint: 'Need +3.96 V: Mg Anode + Ag Cathode (3.17 V) with OVERCLOCK ×1.25 enabled!',
  },
];

export function formatVoltage(v: number): string {
  const rounded = Math.round(v * 100) / 100;
  const sign = rounded > 0 ? '+' : rounded < 0 ? '−' : '';
  return `${sign}${Math.abs(rounded).toFixed(2)} V`;
}

export function computeRawVoltage(anode: MetalId, cathode: MetalId): number {
  const eCell = METALS[cathode].e0 - METALS[anode].e0;
  return Math.round(eCell * 100) / 100;
}

export function computeEffectiveVoltage(
  anode: MetalId,
  cathode: MetalId,
  overclocked: boolean,
): number {
  const raw = computeRawVoltage(anode, cathode);
  const mult = overclocked && raw > 0 ? OVERCLOCK_MULTIPLIER : 1.0;
  return Math.round(raw * mult * 100) / 100;
}

export function evaluateCircuit(
  anode: MetalId | null,
  cathode: MetalId | null,
  saltBridgeConnected: boolean,
  overclocked: boolean,
  level: OutpostLevel,
): { status: CircuitStatus; voltage: number | null; reason: string } {
  if (!anode || !cathode) {
    return {
      status: 'incomplete',
      voltage: null,
      reason: 'Place metal strips in both Anode (−) and Cathode (+) beakers.',
    };
  }

  const voltage = computeEffectiveVoltage(anode, cathode, overclocked);

  if (!saltBridgeConnected) {
    return {
      status: 'incomplete',
      voltage,
      reason: 'Connect the KNO₃ Salt Bridge to close the ion circuit.',
    };
  }

  if (voltage <= 0) {
    return {
      status: 'locked_reverse',
      voltage,
      reason:
        anode === cathode
          ? 'CIRCUIT LOCKED: Identical electrodes produce 0.00 V. Swap one electrode!'
          : `CIRCUIT LOCKED: E°cell = ${formatVoltage(voltage)} ≤ 0. Cathode E° must exceed Anode E°!`,
    };
  }

  if (Math.abs(voltage - level.targetVoltage) > level.tolerance) {
    const dir = voltage < level.targetVoltage ? 'UNDER-VOLTAGE' : 'OVER-VOLTAGE';
    return {
      status: 'locked_mismatch',
      voltage,
      reason: `CIRCUIT LOCKED (${dir}): ${formatVoltage(voltage)} ≠ ${formatVoltage(level.targetVoltage)}. Swap an electrode!`,
    };
  }

  return {
    status: 'running',
    voltage,
    reason: `CIRCUIT ACTIVE: ${formatVoltage(voltage)} powering ${level.name}!`,
  };
}
