import { VaultLevel } from '../types';

export const VAULT_LEVELS: VaultLevel[] = [
  {
    id: 1,
    symbol: 'C',
    name: 'Carbon',
    atomicNumber: 6,
    targetMass: 12.011,
    tolerance: 0.030,
    isotopes: [
      {
        label: 'Carbon-12',
        massNumber: 12,
        atomicMass: 12.000,
        naturalAbundance: 98.9,
        vialTexture: 'vial_cyan',
        accentHex: 0x3bf0ff,
        accentCss: '#3bf0ff',
      },
      {
        label: 'Carbon-13',
        massNumber: 13,
        atomicMass: 13.003,
        naturalAbundance: 1.1,
        vialTexture: 'vial_amber',
        accentHex: 0xffb83b,
        accentCss: '#ffb83b',
      },
    ],
    initialAbundances: [50.0, 50.0],
    flavorNote: 'Organic dating vault — mostly Carbon-12.',
  },
  {
    id: 2,
    symbol: 'B',
    name: 'Boron',
    atomicNumber: 5,
    targetMass: 10.811,
    tolerance: 0.025,
    isotopes: [
      {
        label: 'Boron-10',
        massNumber: 10,
        atomicMass: 10.013,
        naturalAbundance: 19.9,
        vialTexture: 'vial_cyan',
        accentHex: 0x3bf0ff,
        accentCss: '#3bf0ff',
      },
      {
        label: 'Boron-11',
        massNumber: 11,
        atomicMass: 11.009,
        naturalAbundance: 80.1,
        vialTexture: 'vial_amber',
        accentHex: 0xffb83b,
        accentCss: '#ffb83b',
      },
    ],
    initialAbundances: [50.0, 50.0],
    flavorNote: 'Borosilicate archive — leans heavily toward Boron-11.',
  },
  {
    id: 3,
    symbol: 'Cl',
    name: 'Chlorine',
    atomicNumber: 17,
    targetMass: 35.453,
    tolerance: 0.025,
    isotopes: [
      {
        label: 'Chlorine-35',
        massNumber: 35,
        atomicMass: 34.969,
        naturalAbundance: 75.8,
        vialTexture: 'vial_cyan',
        accentHex: 0x3bf0ff,
        accentCss: '#3bf0ff',
      },
      {
        label: 'Chlorine-37',
        massNumber: 37,
        atomicMass: 36.966,
        naturalAbundance: 24.2,
        vialTexture: 'vial_amber',
        accentHex: 0xffb83b,
        accentCss: '#ffb83b',
      },
    ],
    initialAbundances: [45.0, 55.0],
    flavorNote: 'Halogen chamber — roughly three parts Cl-35 to one part Cl-37.',
  },
  {
    id: 4,
    symbol: 'Cu',
    name: 'Copper',
    atomicNumber: 29,
    targetMass: 63.546,
    tolerance: 0.020,
    isotopes: [
      {
        label: 'Copper-63',
        massNumber: 63,
        atomicMass: 62.930,
        naturalAbundance: 69.2,
        vialTexture: 'vial_cyan',
        accentHex: 0x3bf0ff,
        accentCss: '#3bf0ff',
      },
      {
        label: 'Copper-65',
        massNumber: 65,
        atomicMass: 64.928,
        naturalAbundance: 30.8,
        vialTexture: 'vial_amber',
        accentHex: 0xffb83b,
        accentCss: '#ffb83b',
      },
    ],
    initialAbundances: [40.0, 60.0],
    flavorNote: 'Precision bronze vault — narrow tolerance window.',
  },
  {
    id: 5,
    symbol: 'Mg',
    name: 'Magnesium',
    atomicNumber: 12,
    targetMass: 24.305,
    tolerance: 0.025,
    isotopes: [
      {
        label: 'Magnesium-24',
        massNumber: 24,
        atomicMass: 23.985,
        naturalAbundance: 79.0,
        vialTexture: 'vial_cyan',
        accentHex: 0x3bf0ff,
        accentCss: '#3bf0ff',
      },
      {
        label: 'Magnesium-25',
        massNumber: 25,
        atomicMass: 24.986,
        naturalAbundance: 10.0,
        vialTexture: 'vial_amber',
        accentHex: 0xffb83b,
        accentCss: '#ffb83b',
      },
      {
        label: 'Magnesium-26',
        massNumber: 26,
        atomicMass: 25.983,
        naturalAbundance: 11.0,
        vialTexture: 'vial_magenta',
        accentHex: 0xe66bff,
        accentCss: '#e66bff',
      },
    ],
    initialAbundances: [34.0, 33.0, 33.0],
    flavorNote: 'Triple-isotope mineral vault — balance all three vials.',
  },
  {
    id: 6,
    symbol: 'Si',
    name: 'Silicon',
    atomicNumber: 14,
    targetMass: 28.086,
    tolerance: 0.020,
    isotopes: [
      {
        label: 'Silicon-28',
        massNumber: 28,
        atomicMass: 27.977,
        naturalAbundance: 92.2,
        vialTexture: 'vial_cyan',
        accentHex: 0x3bf0ff,
        accentCss: '#3bf0ff',
      },
      {
        label: 'Silicon-29',
        massNumber: 29,
        atomicMass: 28.976,
        naturalAbundance: 4.7,
        vialTexture: 'vial_amber',
        accentHex: 0xffb83b,
        accentCss: '#ffb83b',
      },
      {
        label: 'Silicon-30',
        massNumber: 30,
        atomicMass: 29.974,
        naturalAbundance: 3.1,
        vialTexture: 'vial_magenta',
        accentHex: 0xe66bff,
        accentCss: '#e66bff',
      },
    ],
    initialAbundances: [34.0, 33.0, 33.0],
    flavorNote: 'Master quartz vault — fine-tune three isotopes to 0.020 amu.',
  },
];

export function computeAverageAtomicMass(level: VaultLevel, abundances: number[]): number {
  let sumPct = 0;
  let weighted = 0;
  for (let i = 0; i < level.isotopes.length; i++) {
    const pct = Math.max(0, abundances[i] ?? 0);
    sumPct += pct;
    weighted += pct * level.isotopes[i].atomicMass;
  }
  if (sumPct <= 0) {
    return level.isotopes[0].atomicMass;
  }
  return weighted / sumPct;
}

/**
 * Adjusts slider `changedIndex` to `newValue` (0..100) and smoothly rebalances
 * the other sliders so the total abundance always equals 100.0%.
 */
export function rebalanceAbundances(
  current: number[],
  changedIndex: number,
  newValue: number
): number[] {
  const n = current.length;
  const clamped = Math.round(Math.max(0, Math.min(100, newValue)) * 10) / 10;
  const next = [...current];
  next[changedIndex] = clamped;

  const remainder = Math.round((100 - clamped) * 10) / 10;
  if (n === 2) {
    const otherIdx = changedIndex === 0 ? 1 : 0;
    next[otherIdx] = Math.max(0, remainder);
    return next;
  }

  // 3+ isotopes: distribute remainder proportionally among other indices
  const otherIndices: number[] = [];
  let otherSum = 0;
  for (let i = 0; i < n; i++) {
    if (i !== changedIndex) {
      otherIndices.push(i);
      otherSum += Math.max(0, current[i]);
    }
  }

  let allocated = 0;
  for (let k = 0; k < otherIndices.length; k++) {
    const idx = otherIndices[k];
    if (k === otherIndices.length - 1) {
      next[idx] = Math.max(0, Math.round((remainder - allocated) * 10) / 10);
    } else {
      const share =
        otherSum > 0.001
          ? (Math.max(0, current[idx]) / otherSum) * remainder
          : remainder / otherIndices.length;
      const rounded = Math.round(share * 10) / 10;
      next[idx] = Math.max(0, rounded);
      allocated += next[idx];
    }
  }

  // Final rounding guard so exact sum is 100.0
  const total = next.reduce((a, b) => a + b, 0);
  const diff = Math.round((100 - total) * 10) / 10;
  if (Math.abs(diff) > 0.001) {
    const fixIdx = otherIndices[otherIndices.length - 1];
    next[fixIdx] = Math.max(0, Math.round((next[fixIdx] + diff) * 10) / 10);
  }

  return next;
}
