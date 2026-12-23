import { ChemUnit, LevelDef, QuantityTerm, TileSpec } from '../types';

export const AVOGADRO = 6.022e23;

export const UNIT_COLORS: Record<ChemUnit, { fill: number; hex: string; border: number; text: string; label: string }> = {
  g: {
    fill: 0xd97706,
    hex: '#f59e0b',
    border: 0xfde68a,
    text: '#fffbeb',
    label: 'g',
  },
  mol: {
    fill: 0x0891b2,
    hex: '#06b6d4',
    border: 0xa5f3fc,
    text: '#ecfeff',
    label: 'mol',
  },
  particles: {
    fill: 0x7c3aed,
    hex: '#a855f7',
    border: 0xe9d5ff,
    text: '#faf5ff',
    label: 'particles',
  },
};

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
  '+': '',
};

export function toSuperscript(exp: number): string {
  return String(exp)
    .split('')
    .map((ch) => SUPERSCRIPTS[ch] ?? ch)
    .join('');
}

export function formatSci(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const abs = Math.abs(value);
  if (abs === 0) return '0';
  if (abs >= 1e5 || abs < 1e-3) {
    const exp = Math.floor(Math.log10(abs));
    const mantissa = value / Math.pow(10, exp);
    // Keep 3 decimal places for Avogadro-like numbers (e.g., 6.022, 1.204, 1.807)
    const rounded = Number(mantissa.toFixed(3));
    if (Math.abs(rounded) >= 10) {
      return `${(rounded / 10).toFixed(3)} × 10${toSuperscript(exp + 1)}`;
    }
    const str = rounded.toFixed(3).replace(/0$/, '');
    // Prefer 3 decimals if close to Avogadro multiples like 6.022 or 1.204
    const finalMantissa = Math.abs(mantissa * 1000 - Math.round(mantissa * 1000)) < 0.05 && str.length <= 4
      ? rounded.toFixed(3)
      : rounded.toFixed(3);
    return `${finalMantissa} × 10${toSuperscript(exp)}`;
  }
  if (abs >= 100) return value.toFixed(1);
  if (abs >= 10) return value.toFixed(1);
  return value.toFixed(2);
}

export function formatQuantity(value: number, unit: ChemUnit): string {
  return `${formatSci(value)} ${unit}`;
}

export function makeMolarMassTile(
  id: string,
  molarMass: number,
  molarMassDisplay: string,
  startFlipped = false
): TileSpec {
  return {
    id,
    kind: 'molar_mass',
    top: { value: molarMass, unit: 'g', displayValue: molarMassDisplay },
    bottom: { value: 1, unit: 'mol', displayValue: '1' },
    startFlipped,
  };
}

export function makeAvogadroTile(id: string, startFlipped = false): TileSpec {
  return {
    id,
    kind: 'avogadro',
    top: { value: AVOGADRO, unit: 'particles', displayValue: '6.022 × 10²³' },
    bottom: { value: 1, unit: 'mol', displayValue: '1' },
    startFlipped,
  };
}

export function getEffectiveTerms(spec: TileSpec, flipped: boolean): { num: QuantityTerm; den: QuantityTerm } {
  return flipped
    ? { num: spec.bottom, den: spec.top }
    : { num: spec.top, den: spec.bottom };
}

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    title: 'Water Supply',
    subtitle: '1-Step: Grams → Moles',
    substanceFormula: 'H₂O',
    substanceName: 'Water',
    molarMass: 18.0,
    molarMassDisplay: '18.0',
    startValue: 36.0,
    startUnit: 'g',
    startDisplay: '36.0',
    targetValue: 2.0,
    targetUnit: 'mol',
    targetDisplay: '2.00',
    slotCount: 1,
    tiles: [makeMolarMassTile('l1_mm', 18.0, '18.0', false)],
    hint: 'Place the molar mass tile and FLIP it so "g" is on the bottom to cancel starting grams (36.0 g ÷ 18.0 g/mol = 2.00 mol).',
  },
  {
    id: 2,
    title: 'Carbon Dioxide Flow',
    subtitle: '1-Step: Moles → Particles',
    substanceFormula: 'CO₂',
    substanceName: 'Carbon Dioxide',
    molarMass: 44.0,
    molarMassDisplay: '44.0',
    startValue: 2.0,
    startUnit: 'mol',
    startDisplay: '2.00',
    targetValue: 1.2044e24,
    targetUnit: 'particles',
    targetDisplay: '1.204 × 10²⁴',
    slotCount: 1,
    tiles: [
      makeAvogadroTile('l2_avo', true),
      makeMolarMassTile('l2_mm', 44.0, '44.0', false),
    ],
    hint: 'Use Avogadro’s number (6.022 × 10²³ particles / 1 mol) with "mol" on the bottom to cancel moles.',
  },
  {
    id: 3,
    title: 'Oxygen Reserve',
    subtitle: '1-Step: Moles → Grams',
    substanceFormula: 'O₂',
    substanceName: 'Oxygen Gas',
    molarMass: 32.0,
    molarMassDisplay: '32.0',
    startValue: 2.5,
    startUnit: 'mol',
    startDisplay: '2.50',
    targetValue: 80.0,
    targetUnit: 'g',
    targetDisplay: '80.0',
    slotCount: 1,
    tiles: [
      makeMolarMassTile('l3_mm', 32.0, '32.0', true),
      makeAvogadroTile('l3_avo', false),
    ],
    hint: 'To go from moles to grams, put "1 mol" on the bottom and "32.0 g" on top (2.50 × 32.0 = 80.0 g).',
  },
  {
    id: 4,
    title: 'Salt Crystals',
    subtitle: '1-Step: Particles → Moles',
    substanceFormula: 'NaCl',
    substanceName: 'Sodium Chloride',
    molarMass: 58.4,
    molarMassDisplay: '58.4',
    startValue: 1.8066e24,
    startUnit: 'particles',
    startDisplay: '1.807 × 10²⁴',
    targetValue: 3.0,
    targetUnit: 'mol',
    targetDisplay: '3.00',
    slotCount: 1,
    tiles: [
      makeAvogadroTile('l4_avo', false),
      makeMolarMassTile('l4_mm', 58.4, '58.4', false),
    ],
    hint: 'Put "6.022 × 10²³ particles" on the bottom so particles cancel out, leaving moles on top.',
  },
  {
    id: 5,
    title: 'Water Synthesis',
    subtitle: '2-Step: Grams → Moles → Particles',
    substanceFormula: 'H₂O',
    substanceName: 'Water',
    molarMass: 18.0,
    molarMassDisplay: '18.0',
    startValue: 54.0,
    startUnit: 'g',
    startDisplay: '54.0',
    targetValue: 1.8066e24,
    targetUnit: 'particles',
    targetDisplay: '1.807 × 10²⁴',
    slotCount: 2,
    tiles: [
      makeMolarMassTile('l5_mm', 18.0, '18.0', false),
      makeAvogadroTile('l5_avo', true),
    ],
    hint: 'Two-step bridge! Step 1: convert g → mol (1 mol / 18.0 g). Step 2: convert mol → particles (6.022 × 10²³ particles / 1 mol).',
  },
  {
    id: 6,
    title: 'Iron Core',
    subtitle: '2-Step: Particles → Moles → Grams',
    substanceFormula: 'Fe',
    substanceName: 'Iron',
    molarMass: 55.8,
    molarMassDisplay: '55.8',
    startValue: 1.2044e24,
    startUnit: 'particles',
    startDisplay: '1.204 × 10²⁴',
    targetValue: 111.6,
    targetUnit: 'g',
    targetDisplay: '111.6',
    slotCount: 2,
    tiles: [
      makeAvogadroTile('l6_avo', false),
      makeMolarMassTile('l6_mm', 55.8, '55.8', true),
    ],
    hint: 'Step 1: divide by Avogadro’s number (1 mol / 6.022 × 10²³ particles). Step 2: multiply by molar mass (55.8 g / 1 mol).',
  },
  {
    id: 7,
    title: 'Carbon Capture',
    subtitle: '2-Step: Grams → Moles → Particles',
    substanceFormula: 'CO₂',
    substanceName: 'Carbon Dioxide',
    molarMass: 44.0,
    molarMassDisplay: '44.0',
    startValue: 110.0,
    startUnit: 'g',
    startDisplay: '110.0',
    targetValue: 1.5055e24,
    targetUnit: 'particles',
    targetDisplay: '1.506 × 10²⁴',
    slotCount: 2,
    tiles: [
      makeAvogadroTile('l7_avo', true),
      makeMolarMassTile('l7_mm', 44.0, '44.0', false),
      makeMolarMassTile('l7_mm_extra', 44.0, '44.0', true),
    ],
    hint: 'Cancel grams first (1 mol / 44.0 g → 2.50 mol), then cancel moles (6.022 × 10²³ particles / 1 mol → 1.506 × 10²⁴ particles).',
  },
  {
    id: 8,
    title: 'Saline Reactor',
    subtitle: '2-Step: Particles → Moles → Grams',
    substanceFormula: 'NaCl',
    substanceName: 'Sodium Chloride',
    molarMass: 58.4,
    molarMassDisplay: '58.4',
    startValue: 3.011e23,
    startUnit: 'particles',
    startDisplay: '3.011 × 10²³',
    targetValue: 29.2,
    targetUnit: 'g',
    targetDisplay: '29.2',
    slotCount: 2,
    tiles: [
      makeMolarMassTile('l8_mm', 58.4, '58.4', true),
      makeAvogadroTile('l8_avo', false),
      makeAvogadroTile('l8_avo_extra', true),
    ],
    hint: '3.011 × 10²³ particles is 0.50 mol! Cancel particles first, then multiply by 58.4 g / 1 mol to get 29.2 g.',
  },
];

export function getLevelById(id: number): LevelDef {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0];
}
