import { CaseDefinition, CompoundDef, PrecipitateColor, ReactionResult } from './types';

export const TUBE_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

export const COMPOUND_POOL: Record<string, CompoundDef> = {
  AgNO3: {
    id: 'AgNO3',
    formula: 'AgNO₃',
    name: 'Silver nitrate',
    cation: 'Ag+',
    anion: 'NO3-',
  },
  NaCl: {
    id: 'NaCl',
    formula: 'NaCl',
    name: 'Sodium chloride',
    cation: 'Na+',
    anion: 'Cl-',
  },
  PbNO3_2: {
    id: 'PbNO3_2',
    formula: 'Pb(NO₃)₂',
    name: 'Lead(II) nitrate',
    cation: 'Pb2+',
    anion: 'NO3-',
  },
  KI: {
    id: 'KI',
    formula: 'KI',
    name: 'Potassium iodide',
    cation: 'K+',
    anion: 'I-',
  },
  CuSO4: {
    id: 'CuSO4',
    formula: 'CuSO₄',
    name: 'Copper(II) sulfate',
    cation: 'Cu2+',
    anion: 'SO4_2-',
  },
  NaOH: {
    id: 'NaOH',
    formula: 'NaOH',
    name: 'Sodium hydroxide',
    cation: 'Na+',
    anion: 'OH-',
  },
  BaCl2: {
    id: 'BaCl2',
    formula: 'BaCl₂',
    name: 'Barium chloride',
    cation: 'Ba2+',
    anion: 'Cl-',
  },
  Na2SO4: {
    id: 'Na2SO4',
    formula: 'Na₂SO₄',
    name: 'Sodium sulfate',
    cation: 'Na+',
    anion: 'SO4_2-',
  },
  Na2CO3: {
    id: 'Na2CO3',
    formula: 'Na₂CO₃',
    name: 'Sodium carbonate',
    cation: 'Na+',
    anion: 'CO3_2-',
  },
  CaCl2: {
    id: 'CaCl2',
    formula: 'CaCl₂',
    name: 'Calcium chloride',
    cation: 'Ca2+',
    anion: 'Cl-',
  },
  CuNO3_2: {
    id: 'CuNO3_2',
    formula: 'Cu(NO₃)₂',
    name: 'Copper(II) nitrate',
    cation: 'Cu2+',
    anion: 'NO3-',
  },
};

interface InsolublePair {
  formula: string;
  color: PrecipitateColor;
}

// HS Chemistry (G10-G12) Solubility Rules lookup for insoluble cation+anion products
const INSOLUBLE_PRODUCTS: Record<string, InsolublePair> = {
  // Halides (Cl-, I-) with Ag+, Pb2+
  'Ag+|Cl-': { formula: 'AgCl(s)', color: 'WHITE' },
  'Pb2+|Cl-': { formula: 'PbCl₂(s)', color: 'WHITE' },
  'Pb2+|I-': { formula: 'PbI₂(s)', color: 'YELLOW' },
  'Ag+|I-': { formula: 'AgI(s)', color: 'YELLOW' },

  // Sulfates (SO4 2-) with Ba2+, Pb2+, Ca2+
  'Ba2+|SO4_2-': { formula: 'BaSO₄(s)', color: 'WHITE' },
  'Pb2+|SO4_2-': { formula: 'PbSO₄(s)', color: 'WHITE' },
  'Ca2+|SO4_2-': { formula: 'CaSO₄(s)', color: 'WHITE' },

  // Hydroxides (OH-) insoluble except Na+, K+, Ba2+
  'Cu2+|OH-': { formula: 'Cu(OH)₂(s)', color: 'BLUE' },
  'Pb2+|OH-': { formula: 'Pb(OH)₂(s)', color: 'WHITE' },
  'Ca2+|OH-': { formula: 'Ca(OH)₂(s)', color: 'WHITE' },
  'Ag+|OH-': { formula: 'Ag₂O(s)', color: 'BROWN' },

  // Carbonates (CO3 2-) insoluble except Na+, K+
  'Ca2+|CO3_2-': { formula: 'CaCO₃(s)', color: 'WHITE' },
  'Ba2+|CO3_2-': { formula: 'BaCO₃(s)', color: 'WHITE' },
  'Pb2+|CO3_2-': { formula: 'PbCO₃(s)', color: 'WHITE' },
  'Ag+|CO3_2-': { formula: 'Ag₂CO₃(s)', color: 'YELLOW' },
  'Cu2+|CO3_2-': { formula: 'CuCO₃(s)', color: 'BLUE' },
};

const COLOR_META: Record<
  PrecipitateColor,
  { label: string; shortCode: string; tintHex: number; cssColor: string }
> = {
  NR: {
    label: 'No Reaction (Clear)',
    shortCode: 'NR',
    tintHex: 0x94a3b8,
    cssColor: 'rgba(148, 163, 184, 0.35)',
  },
  WHITE: {
    label: 'White Precipitate',
    shortCode: 'W',
    tintHex: 0xf8fafc,
    cssColor: '#f8fafc',
  },
  YELLOW: {
    label: 'Bright Yellow Precipitate',
    shortCode: 'Y',
    tintHex: 0xfacc15,
    cssColor: '#facc15',
  },
  BLUE: {
    label: 'Deep Blue Precipitate',
    shortCode: 'B',
    tintHex: 0x2563eb,
    cssColor: '#2563eb',
  },
  BROWN: {
    label: 'Dark Brown Precipitate',
    shortCode: 'Br',
    tintHex: 0x92400e,
    cssColor: '#b45309',
  },
};

export function mixCompounds(idA: string, idB: string): ReactionResult {
  const a = COMPOUND_POOL[idA];
  const b = COMPOUND_POOL[idB];
  if (!a || !b || idA === idB) {
    const meta = COLOR_META.NR;
    return {
      hasPrecipitate: false,
      color: 'NR',
      precipitateFormula: '',
      colorLabel: meta.label,
      shortCode: meta.shortCode,
      tintHex: meta.tintHex,
      cssColor: meta.cssColor,
    };
  }

  // Double replacement swaps partners: (a.cation + b.anion) and (b.cation + a.anion)
  const p1 = INSOLUBLE_PRODUCTS[`${a.cation}|${b.anion}`];
  const p2 = INSOLUBLE_PRODUCTS[`${b.cation}|${a.anion}`];

  const found: InsolublePair[] = [];
  if (p1) found.push(p1);
  if (p2) found.push(p2);

  if (found.length === 0) {
    const meta = COLOR_META.NR;
    return {
      hasPrecipitate: false,
      color: 'NR',
      precipitateFormula: '',
      colorLabel: meta.label,
      shortCode: meta.shortCode,
      tintHex: meta.tintHex,
      cssColor: meta.cssColor,
    };
  }

  // If both products precipitate, vivid chromatic color dominates over white
  const priority: Record<PrecipitateColor, number> = {
    NR: 0,
    WHITE: 1,
    BROWN: 2,
    BLUE: 3,
    YELLOW: 4,
  };
  found.sort((x, y) => priority[y.color] - priority[x.color]);
  const dominant = found[0];
  const formulas = found.map((f) => f.formula).join(' + ');
  const meta = COLOR_META[dominant.color];

  return {
    hasPrecipitate: true,
    color: dominant.color,
    precipitateFormula: formulas,
    colorLabel: meta.label,
    shortCode: meta.shortCode,
    tintHex: meta.tintHex,
    cssColor: meta.cssColor,
  };
}

// Precompute all 6! = 720 permutations of [0,1,2,3,4,5] for instant automorphism verification
const PERMUTATIONS_6: number[][] = (() => {
  const result: number[][] = [];
  const perm = (arr: number[], l: number) => {
    if (l === arr.length) {
      result.push(arr.slice());
      return;
    }
    for (let i = l; i < arr.length; i++) {
      [arr[l], arr[i]] = [arr[i], arr[l]];
      perm(arr, l + 1);
      [arr[l], arr[i]] = [arr[i], arr[l]];
    }
  };
  perm([0, 1, 2, 3, 4, 5], 0);
  return result;
})();

/**
 * Verifies that a 6-compound set has an automorphism group of size 1
 * under pairwise precipitate color observations — guaranteeing every tube
 * is mathematically uniquely identifiable!
 */
export function isUniquelySolvable(compoundIds: string[]): boolean {
  if (compoundIds.length !== 6) return false;
  const matrix: PrecipitateColor[][] = Array.from({ length: 6 }, (_, i) =>
    Array.from({ length: 6 }, (_, j) =>
      i === j ? 'NR' : mixCompounds(compoundIds[i], compoundIds[j]).color
    )
  );

  let automorphisms = 0;
  for (let pIdx = 0; pIdx < PERMUTATIONS_6.length; pIdx++) {
    const p = PERMUTATIONS_6[pIdx];
    let matches = true;
    for (let i = 0; i < 6 && matches; i++) {
      for (let j = i + 1; j < 6; j++) {
        if (matrix[i][j] !== matrix[p[i]][p[j]]) {
          matches = false;
          break;
        }
      }
    }
    if (matches) {
      automorphisms++;
      if (automorphisms > 1) return false;
    }
  }
  return automorphisms === 1;
}

export const CURATED_CASES: CaseDefinition[] = [
  {
    caseNumber: 1,
    title: 'The Iconic Six',
    compoundIds: ['AgNO3', 'NaCl', 'PbNO3_2', 'KI', 'CuSO4', 'NaOH'],
  },
  {
    caseNumber: 2,
    title: 'Sulfate Trail',
    compoundIds: ['AgNO3', 'BaCl2', 'CuSO4', 'NaOH', 'KI', 'Na2SO4'],
  },
  {
    caseNumber: 3,
    title: 'Heavy Metal Panel',
    compoundIds: ['PbNO3_2', 'BaCl2', 'Na2SO4', 'KI', 'CuNO3_2', 'NaOH'],
  },
  {
    caseNumber: 4,
    title: 'Carbonate Evidence',
    compoundIds: ['AgNO3', 'Na2CO3', 'CaCl2', 'CuSO4', 'KI', 'NaOH'],
  },
  {
    caseNumber: 5,
    title: 'Crime-Lab Finale',
    compoundIds: ['PbNO3_2', 'AgNO3', 'BaCl2', 'CuSO4', 'Na2CO3', 'KI'],
  },
];

const ALL_COMPOUND_IDS = Object.keys(COMPOUND_POOL);

export function shuffleArray<T>(items: T[]): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates a guaranteed uniquely-solvable 6-compound forensic case
 * with rich precipitate color variety (at least 2 distinct precipitate colors).
 */
export function generateRandomCase(caseNumber: number): CaseDefinition {
  const titles = [
    'Cold-Case Reagent Rack',
    'Evidence Locker Audit',
    'Unlabeled Assay',
    'Forensic Blind Test',
    'Toxicology Sweep',
    'Trace Ion Mystery',
  ];
  const title = titles[(caseNumber - 1) % titles.length];

  for (let attempt = 0; attempt < 200; attempt++) {
    const picked = shuffleArray(ALL_COMPOUND_IDS).slice(0, 6);
    if (!isUniquelySolvable(picked)) continue;

    // Require at least 2 distinct precipitate colors (e.g. Yellow + White or Blue + White)
    const colors = new Set<PrecipitateColor>();
    for (let i = 0; i < 6; i++) {
      for (let j = i + 1; j < 6; j++) {
        const c = mixCompounds(picked[i], picked[j]).color;
        if (c !== 'NR') colors.add(c);
      }
    }
    if (colors.size >= 2) {
      return { caseNumber, title, compoundIds: picked };
    }
  }

  // Fallback to guaranteed iconic six
  return {
    caseNumber,
    title,
    compoundIds: CURATED_CASES[0].compoundIds.slice(),
  };
}

export function getCaseDefinition(caseNumber: number, isEndless: boolean): CaseDefinition {
  if (!isEndless && caseNumber >= 1 && caseNumber <= CURATED_CASES.length) {
    const base = CURATED_CASES[caseNumber - 1];
    // Verify curated case just in case, fallback to random if needed
    if (isUniquelySolvable(base.compoundIds)) {
      return { ...base, compoundIds: base.compoundIds.slice() };
    }
  }
  return generateRandomCase(caseNumber);
}
