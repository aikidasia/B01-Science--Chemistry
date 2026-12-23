import {
  BalanceEvaluation,
  BrassPinDef,
  ElementCountSummary,
  ElementInfo,
  ElementSymbol,
  MoleculeDef,
  ReactionDef,
} from './types';

export const ELEMENTS: Record<ElementSymbol, ElementInfo> = {
  H: {
    symbol: 'H',
    name: 'Hydrogen',
    atomicMass: 1.008,
    color: 0xf1f5f9,
    hex: '#f1f5f9',
    highlight: 0xffffff,
    textColor: '#1e293b',
    radius: 11,
  },
  C: {
    symbol: 'C',
    name: 'Carbon',
    atomicMass: 12.011,
    color: 0x3b4252,
    hex: '#3b4252',
    highlight: 0x6b7280,
    textColor: '#f8fafc',
    radius: 15,
  },
  N: {
    symbol: 'N',
    name: 'Nitrogen',
    atomicMass: 14.007,
    color: 0x3b82f6,
    hex: '#3b82f6',
    highlight: 0x93c5fd,
    textColor: '#ffffff',
    radius: 14,
  },
  O: {
    symbol: 'O',
    name: 'Oxygen',
    atomicMass: 15.999,
    color: 0xe63946,
    hex: '#e63946',
    highlight: 0xff8fa3,
    textColor: '#ffffff',
    radius: 14,
  },
  Na: {
    symbol: 'Na',
    name: 'Sodium',
    atomicMass: 22.99,
    color: 0x8b5cf6,
    hex: '#8b5cf6',
    highlight: 0xc4b5fd,
    textColor: '#ffffff',
    radius: 16,
  },
  Mg: {
    symbol: 'Mg',
    name: 'Magnesium',
    atomicMass: 24.305,
    color: 0xa78bfa,
    hex: '#a78bfa',
    highlight: 0xddd6fe,
    textColor: '#1e1b4b',
    radius: 16,
  },
  Al: {
    symbol: 'Al',
    name: 'Aluminum',
    atomicMass: 26.982,
    color: 0x94a3b8,
    hex: '#94a3b8',
    highlight: 0xe2e8f0,
    textColor: '#0f172a',
    radius: 16,
  },
  Cl: {
    symbol: 'Cl',
    name: 'Chlorine',
    atomicMass: 35.45,
    color: 0x22c55e,
    hex: '#22c55e',
    highlight: 0x86efac,
    textColor: '#052e16',
    radius: 16,
  },
  Ca: {
    symbol: 'Ca',
    name: 'Calcium',
    atomicMass: 40.078,
    color: 0x2dd4bf,
    hex: '#2dd4bf',
    highlight: 0x99f6e4,
    textColor: '#042f2e',
    radius: 17,
  },
  Fe: {
    symbol: 'Fe',
    name: 'Iron',
    atomicMass: 55.845,
    color: 0xd97706,
    hex: '#d97706',
    highlight: 0xfcd34d,
    textColor: '#fffbeb',
    radius: 17,
  },
  Zn: {
    symbol: 'Zn',
    name: 'Zinc',
    atomicMass: 65.38,
    color: 0x0ea5e9,
    hex: '#0ea5e9',
    highlight: 0x7dd3fc,
    textColor: '#ffffff',
    radius: 17,
  },
};

export const BRASS_PINS: BrassPinDef[] = [
  { id: 'spark', name: 'Spark Pin', streakRequired: 3, tint: 0xffd580 },
  { id: 'scale', name: 'Equilibrium Pin', streakRequired: 5, tint: 0xf5b942 },
  { id: 'catalyst', name: 'Catalyst Pin', streakRequired: 8, tint: 0x6ee7b7 },
  { id: 'master', name: 'Master Chemist Pin', streakRequired: 12, tint: 0xfef08a },
];

const SUBSCRIPT_MAP: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

export function toSubscript(n: number): string {
  if (n <= 1) return '';
  return String(n)
    .split('')
    .map((ch) => SUBSCRIPT_MAP[ch] ?? ch)
    .join('');
}

export function formatFormula(mol: MoleculeDef): string {
  return mol.segments.map((s) => `${s.symbol}${toSubscript(s.count)}`).join('');
}

function mol(
  id: string,
  name: string,
  segments: Array<[ElementSymbol, number]>,
  solution: number,
  startCoeff = 1
): MoleculeDef {
  const atoms: Partial<Record<ElementSymbol, number>> = {};
  for (const [sym, cnt] of segments) {
    atoms[sym] = (atoms[sym] ?? 0) + cnt;
  }
  return {
    id,
    name,
    segments: segments.map(([symbol, count]) => ({ symbol, count })),
    atoms,
    solution,
    startCoeff,
  };
}

export const REACTIONS: ReactionDef[] = [
  // TIER 1 — Fundamentals
  {
    id: 'water_synthesis',
    name: 'Water Synthesis',
    category: 'SYNTHESIS',
    tier: 1,
    reactants: [
      mol('H2', 'Hydrogen', [['H', 2]], 2),
      mol('O2', 'Oxygen', [['O', 2]], 1),
    ],
    products: [mol('H2O', 'Water', [['H', 2], ['O', 1]], 2)],
    flavor: 'Clean hydrogen combustion produces pure water vapor!',
  },
  {
    id: 'magnesium_oxide',
    name: 'Magnesium Flash',
    category: 'SYNTHESIS',
    tier: 1,
    reactants: [
      mol('Mg', 'Magnesium', [['Mg', 1]], 2),
      mol('O2', 'Oxygen', [['O', 2]], 1),
    ],
    products: [mol('MgO', 'Magnesium Oxide', [['Mg', 1], ['O', 1]], 2)],
    flavor: 'Magnesium burns with a brilliant white glow to form MgO.',
  },
  {
    id: 'ammonia_haber',
    name: 'Ammonia Synthesis',
    category: 'SYNTHESIS',
    tier: 1,
    reactants: [
      mol('N2', 'Nitrogen', [['N', 2]], 1),
      mol('H2', 'Hydrogen', [['H', 2]], 3),
    ],
    products: [mol('NH3', 'Ammonia', [['N', 1], ['H', 3]], 2)],
    flavor: 'The Haber process turns air and hydrogen into vital fertilizer.',
  },
  {
    id: 'peroxide_decomp',
    name: 'Peroxide Breakdown',
    category: 'DECOMPOSITION',
    tier: 1,
    reactants: [mol('H2O2', 'Hydrogen Peroxide', [['H', 2], ['O', 2]], 2)],
    products: [
      mol('H2O', 'Water', [['H', 2], ['O', 1]], 2),
      mol('O2', 'Oxygen', [['O', 2]], 1),
    ],
    flavor: 'Catalysts rapidly split hydrogen peroxide into water and oxygen!',
  },

  // TIER 2 — Carbon & Combustion
  {
    id: 'co_oxidation',
    name: 'Carbon Monoxide Burn',
    category: 'COMBUSTION',
    tier: 2,
    reactants: [
      mol('CO', 'Carbon Monoxide', [['C', 1], ['O', 1]], 2),
      mol('O2', 'Oxygen', [['O', 2]], 1),
    ],
    products: [mol('CO2', 'Carbon Dioxide', [['C', 1], ['O', 2]], 2)],
    flavor: 'Catalytic converters oxidize CO cleanly into CO₂.',
  },
  {
    id: 'methane_combustion',
    name: 'Methane Combustion',
    category: 'COMBUSTION',
    tier: 2,
    reactants: [
      mol('CH4', 'Methane', [['C', 1], ['H', 4]], 1),
      mol('O2', 'Oxygen', [['O', 2]], 2),
    ],
    products: [
      mol('CO2', 'Carbon Dioxide', [['C', 1], ['O', 2]], 1),
      mol('H2O', 'Water', [['H', 2], ['O', 1]], 2),
    ],
    flavor: 'Natural gas powers lab Bunsen burners with a crisp blue flame.',
  },
  {
    id: 'sodium_chloride',
    name: 'Salt Crystallization',
    category: 'SYNTHESIS',
    tier: 2,
    reactants: [
      mol('Na', 'Sodium', [['Na', 1]], 2),
      mol('Cl2', 'Chlorine', [['Cl', 2]], 1),
    ],
    products: [mol('NaCl', 'Sodium Chloride', [['Na', 1], ['Cl', 1]], 2)],
    flavor: 'Two reactive elements combine into everyday table salt!',
  },
  {
    id: 'zinc_acid',
    name: 'Zinc & Acid Release',
    category: 'REPLACEMENT',
    tier: 2,
    reactants: [
      mol('Zn', 'Zinc', [['Zn', 1]], 1),
      mol('HCl', 'Hydrochloric Acid', [['H', 1], ['Cl', 1]], 2),
    ],
    products: [
      mol('ZnCl2', 'Zinc Chloride', [['Zn', 1], ['Cl', 2]], 1),
      mol('H2', 'Hydrogen', [['H', 2]], 1),
    ],
    flavor: 'Zinc displaces hydrogen, bubbling crisp H₂ gas into the dome.',
  },

  // TIER 3 — Metals & Multi-Atom Compounds
  {
    id: 'iron_rust',
    name: 'Iron Oxide Forge',
    category: 'SYNTHESIS',
    tier: 3,
    reactants: [
      mol('Fe', 'Iron', [['Fe', 1]], 4),
      mol('O2', 'Oxygen', [['O', 2]], 3),
    ],
    products: [mol('Fe2O3', 'Iron(III) Oxide', [['Fe', 2], ['O', 3]], 2)],
    flavor: 'Four iron atoms pair with three O₂ molecules to form rust.',
  },
  {
    id: 'aluminum_oxide',
    name: 'Alumina Shield',
    category: 'SYNTHESIS',
    tier: 3,
    reactants: [
      mol('Al', 'Aluminum', [['Al', 1]], 4),
      mol('O2', 'Oxygen', [['O', 2]], 3),
    ],
    products: [mol('Al2O3', 'Aluminum Oxide', [['Al', 2], ['O', 3]], 2)],
    flavor: 'A microscopic Al₂O₃ layer protects aluminum from corrosion.',
  },
  {
    id: 'sodium_water',
    name: 'Alkali Splash',
    category: 'REPLACEMENT',
    tier: 3,
    reactants: [
      mol('Na', 'Sodium', [['Na', 1]], 2),
      mol('H2O', 'Water', [['H', 2], ['O', 1]], 2),
    ],
    products: [
      mol('NaOH', 'Sodium Hydroxide', [['Na', 1], ['O', 1], ['H', 1]], 2),
      mol('H2', 'Hydrogen', [['H', 2]], 1),
    ],
    flavor: 'Sodium skims across water, releasing hydrogen gas and lye.',
  },
  {
    id: 'propane_burn',
    name: 'Propane Torch',
    category: 'COMBUSTION',
    tier: 3,
    reactants: [
      mol('C3H8', 'Propane', [['C', 3], ['H', 8]], 1),
      mol('O2', 'Oxygen', [['O', 2]], 5),
    ],
    products: [
      mol('CO2', 'Carbon Dioxide', [['C', 1], ['O', 2]], 3),
      mol('H2O', 'Water', [['H', 2], ['O', 1]], 4),
    ],
    flavor: 'Every carbon becomes CO₂ and every pair of hydrogens forms H₂O.',
  },

  // TIER 4 — Master Reactor
  {
    id: 'iron_smelting',
    name: 'Blast Furnace Smelt',
    category: 'REDOX',
    tier: 4,
    reactants: [
      mol('Fe2O3', 'Iron(III) Oxide', [['Fe', 2], ['O', 3]], 1),
      mol('CO', 'Carbon Monoxide', [['C', 1], ['O', 1]], 3),
    ],
    products: [
      mol('Fe', 'Iron', [['Fe', 1]], 2),
      mol('CO2', 'Carbon Dioxide', [['C', 1], ['O', 2]], 3),
    ],
    flavor: 'Carbon monoxide strips oxygen from ore to yield pure iron!',
  },
  {
    id: 'ethanol_combustion',
    name: 'Bio-Ethanol Burn',
    category: 'COMBUSTION',
    tier: 4,
    reactants: [
      mol('C2H6O', 'Ethanol', [['C', 2], ['H', 6], ['O', 1]], 1),
      mol('O2', 'Oxygen', [['O', 2]], 3),
    ],
    products: [
      mol('CO2', 'Carbon Dioxide', [['C', 1], ['O', 2]], 2),
      mol('H2O', 'Water', [['H', 2], ['O', 1]], 3),
    ],
    flavor: 'Don’t forget the single oxygen atom already inside ethanol!',
  },
  {
    id: 'ammonia_oxidation',
    name: 'Ostwald Reactor',
    category: 'REDOX',
    tier: 4,
    reactants: [
      mol('NH3', 'Ammonia', [['N', 1], ['H', 3]], 4),
      mol('O2', 'Oxygen', [['O', 2]], 5),
    ],
    products: [
      mol('NO', 'Nitric Oxide', [['N', 1], ['O', 1]], 4),
      mol('H2O', 'Water', [['H', 2], ['O', 1]], 6),
    ],
    flavor: 'A classic multi-step stoichiometry challenge — masterfully done!',
  },
  {
    id: 'photosynthesis',
    name: 'Solar Photosynthesis',
    category: 'SYNTHESIS',
    tier: 4,
    reactants: [
      mol('CO2', 'Carbon Dioxide', [['C', 1], ['O', 2]], 6),
      mol('H2O', 'Water', [['H', 2], ['O', 1]], 6),
    ],
    products: [
      mol('C6H12O6', 'Glucose', [['C', 6], ['H', 12], ['O', 6]], 1),
      mol('O2', 'Oxygen', [['O', 2]], 6),
    ],
    flavor: 'Nature’s ultimate balance: sunlight turns CO₂ and water into sugar!',
  },
];

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function evaluateEquation(
  reaction: ReactionDef,
  reactantCoeffs: number[],
  productCoeffs: number[]
): BalanceEvaluation {
  const leftCounts: Partial<Record<ElementSymbol, number>> = {};
  const rightCounts: Partial<Record<ElementSymbol, number>> = {};
  const symbolOrder: ElementSymbol[] = [];

  const registerSymbol = (sym: ElementSymbol) => {
    if (!symbolOrder.includes(sym)) symbolOrder.push(sym);
  };

  let leftMass = 0;
  let leftAtoms = 0;
  reaction.reactants.forEach((m, idx) => {
    const c = reactantCoeffs[idx] ?? 1;
    for (const [symKey, count] of Object.entries(m.atoms) as Array<[ElementSymbol, number]>) {
      registerSymbol(symKey);
      const total = count * c;
      leftCounts[symKey] = (leftCounts[symKey] ?? 0) + total;
      leftAtoms += total;
      leftMass += total * ELEMENTS[symKey].atomicMass;
    }
  });

  let rightMass = 0;
  let rightAtoms = 0;
  reaction.products.forEach((m, idx) => {
    const c = productCoeffs[idx] ?? 1;
    for (const [symKey, count] of Object.entries(m.atoms) as Array<[ElementSymbol, number]>) {
      registerSymbol(symKey);
      const total = count * c;
      rightCounts[symKey] = (rightCounts[symKey] ?? 0) + total;
      rightAtoms += total;
      rightMass += total * ELEMENTS[symKey].atomicMass;
    }
  });

  const elements: ElementCountSummary[] = symbolOrder.map((symbol) => {
    const left = leftCounts[symbol] ?? 0;
    const right = rightCounts[symbol] ?? 0;
    return {
      symbol,
      left,
      right,
      balanced: left === right && left > 0,
    };
  });

  const isBalanced = elements.length > 0 && elements.every((e) => e.balanced);

  const allCoeffs = [...reactantCoeffs, ...productCoeffs];
  const overallGcd = allCoeffs.reduce((acc, v) => gcd(acc, v), allCoeffs[0] ?? 1);
  const isReduced = overallGcd === 1;

  // Compute physical tilt in [-1, 1]
  // Negative = left pan heavier (tilts down on left); Positive = right pan heavier
  let tiltTarget = 0;
  if (!isBalanced) {
    const totalMass = Math.max(1, leftMass + rightMass);
    const massRatio = (rightMass - leftMass) / totalMass;
    const atomRatio = (rightAtoms - leftAtoms) / Math.max(1, leftAtoms + rightAtoms);
    const raw = massRatio * 0.7 + atomRatio * 0.3;
    // Clamp smoothly and guarantee a slight visible lean if masses accidentally tie while elements mismatch
    tiltTarget = Math.max(-1, Math.min(1, raw * 2.4));
    if (Math.abs(tiltTarget) < 0.08) {
      const firstMismatch = elements.find((e) => !e.balanced);
      tiltTarget = firstMismatch && firstMismatch.left > firstMismatch.right ? -0.1 : 0.1;
    }
  }

  let hint = 'All elements conserved — ready to ignite!';
  if (!isBalanced) {
    const off = elements.find((e) => !e.balanced);
    if (off) {
      const info = ELEMENTS[off.symbol];
      if (off.left < off.right) {
        hint = `${info.name} (${off.symbol}): ${off.left} on left vs ${off.right} on right — increase a reactant dial.`;
      } else {
        hint = `${info.name} (${off.symbol}): ${off.left} on left vs ${off.right} on right — increase a product dial.`;
      }
    }
  }

  return {
    elements,
    leftMass,
    rightMass,
    leftAtoms,
    rightAtoms,
    isBalanced,
    isReduced,
    tiltTarget,
    hint,
  };
}
