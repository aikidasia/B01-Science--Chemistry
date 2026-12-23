import type { FuelOrder } from './types';

export const FUEL_ORDERS: FuelOrder[] = [
  {
    id: 1,
    code: 'ORD-01',
    title: 'Propane',
    subtitle: '3-Carbon Straight Alkane (C₃H₈)',
    hint: 'Snap 3 carbons in a row with single bonds.',
    targetNames: ['propane'],
    rewardCredits: 100,
  },
  {
    id: 2,
    code: 'ORD-02',
    title: 'Propene',
    subtitle: '3-Carbon Alkene (C₃H₆)',
    hint: 'Build a 3-carbon chain, then tap a bond to make it a DOUBLE bond.',
    targetNames: ['propene'],
    rewardCredits: 120,
  },
  {
    id: 3,
    code: 'ORD-03',
    title: 'Pentane',
    subtitle: '5-Carbon Straight Alkane (C₅H₁₂)',
    hint: 'Build a straight 5-carbon chain (BP 36.1°C, Octane 62).',
    targetNames: ['pentane'],
    rewardCredits: 140,
    scarcityTrigger: {
      scarceIsotope: 'C12',
      limit: 3,
      durationSec: 22,
      message: 'C-12 SUPPLY LOW — Use C-13 Isotope blocks to finish!',
    },
  },
  {
    id: 4,
    code: 'ORD-04',
    title: 'Isopentane',
    subtitle: '2-Methylbutane (C₅H₁₂) • Octane 92',
    hint: '4-carbon chain with 1 methyl branch on C-2. Watch Octane jump!',
    targetNames: ['2-methylbutane', 'isopentane'],
    rewardCredits: 160,
  },
  {
    id: 5,
    code: 'ORD-05',
    title: 'Neopentane',
    subtitle: '2,2-Dimethylpropane (C₅H₁₂) • BP 9.5°C',
    hint: '1 central carbon bonded to 4 surrounding carbons in a cross.',
    targetNames: ['2,2-dimethylpropane', 'neopentane'],
    rewardCredits: 180,
    scarcityTrigger: {
      scarceIsotope: 'C13',
      limit: 2,
      durationSec: 20,
      message: 'C-13 SHORTAGE — Standard C-12 stock abundant!',
    },
  },
  {
    id: 6,
    code: 'ORD-06',
    title: 'Butyne',
    subtitle: '1-Butyne or 2-Butyne (C₄H₆)',
    hint: '4-carbon chain with one TRIPLE bond (tap a bond twice).',
    targetNames: ['1-butyne', '2-butyne'],
    rewardCredits: 200,
  },
  {
    id: 7,
    code: 'ORD-07',
    title: 'Cyclobutane',
    subtitle: '4-Carbon Ring Alkane (C₄H₈)',
    hint: 'Connect 4 carbons into a closed 2×2 square ring.',
    targetNames: ['cyclobutane'],
    requireRing: true,
    rewardCredits: 220,
    scarcityTrigger: {
      scarceIsotope: 'C12',
      limit: 2,
      durationSec: 24,
      message: 'C-12 SHORTAGE — Blend C-13 Isotopes for bonus credits!',
    },
  },
  {
    id: 8,
    code: 'ORD-08',
    title: 'High-Octane C₆ Fuel',
    subtitle: 'C₆H₁₄ Isomer • Octane ≥ 90 & BP ≤ 58°C',
    hint: 'Build a heavily branched 6-carbon alkane (like 2,2- or 2,3-dimethylbutane).',
    targetFormula: 'C6H14',
    minOctane: 90,
    maxBoilingPointC: 58,
    rewardCredits: 250,
  },
  {
    id: 9,
    code: 'ORD-09',
    title: '1,3-Butadiene',
    subtitle: 'Conjugated Diene (C₄H₆)',
    hint: '4-carbon chain with TWO double bonds at the ends (C=C-C=C).',
    targetNames: ['1,3-butadiene'],
    rewardCredits: 280,
  },
  {
    id: 10,
    code: 'ORD-10',
    title: 'Cyclohexane',
    subtitle: '6-Carbon Ring Alkane (C₆H₁₂) • BP 80.7°C',
    hint: 'Close a 6-carbon loop (2×3 rectangle) on the assembly track.',
    targetNames: ['cyclohexane'],
    requireRing: true,
    rewardCredits: 320,
    scarcityTrigger: {
      scarceIsotope: 'C12',
      limit: 4,
      durationSec: 25,
      message: 'C-12 SCARCITY — Complete the ring with C-13 Isotope tracers!',
    },
  },
];

export function getOrderForIndex(index: number): FuelOrder {
  if (index < FUEL_ORDERS.length) {
    return FUEL_ORDERS[index];
  }
  // Endless synthesis cycle after Order 10
  const base = FUEL_ORDERS[index % FUEL_ORDERS.length];
  return {
    ...base,
    id: index + 1,
    code: `ORD-${String(index + 1).padStart(2, '0')}`,
    rewardCredits: base.rewardCredits + 50,
  };
}

export interface ClampUpgradeInfo {
  level: number;
  name: string;
  snapMs: number;
  snapRadiusBonus: number;
  cost: number;
  desc: string;
}

export const CLAMP_LEVELS: ClampUpgradeInfo[] = [
  { level: 0, name: 'Standard Grips', snapMs: 220, snapRadiusBonus: 0, cost: 0, desc: 'Baseline 220ms alignment' },
  { level: 1, name: 'Precision Clamps Mk I', snapMs: 155, snapRadiusBonus: 6, cost: 120, desc: '30% faster snap (155ms)' },
  { level: 2, name: 'Precision Clamps Mk II', snapMs: 110, snapRadiusBonus: 12, cost: 180, desc: '50% faster snap (110ms)' },
  { level: 3, name: 'Magnetic Clamps Mk III', snapMs: 75, snapRadiusBonus: 18, cost: 260, desc: '66% faster snap (75ms)' },
  { level: 4, name: 'Servo Clamps Mk IV', snapMs: 50, snapRadiusBonus: 24, cost: 360, desc: '77% faster snap (50ms)' },
  { level: 5, name: 'Quantum Clamps MAX', snapMs: 32, snapRadiusBonus: 30, cost: 480, desc: 'Instant 32ms snap-lock!' },
];
