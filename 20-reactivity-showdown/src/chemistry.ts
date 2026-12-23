import { MetalCardDef, MetalSymbol, ReactionResult, SolutionCardDef } from './types';

export interface ActivitySeriesEntry {
  symbol: MetalSymbol;
  name: string;
  rank: number;
  isReference?: boolean;
  color: string;
}

/** Real HS Chemistry Metal Activity Series (most reactive -> least reactive). */
export const ACTIVITY_SERIES: ActivitySeriesEntry[] = [
  { symbol: 'K', name: 'Potassium', rank: 13, color: '#f5d76e' },
  { symbol: 'Na', name: 'Sodium', rank: 12, color: '#f2ca52' },
  { symbol: 'Ca', name: 'Calcium', rank: 11, color: '#e6c88a' },
  { symbol: 'Mg', name: 'Magnesium', rank: 10, color: '#d6e4ed' },
  { symbol: 'Al', name: 'Aluminum', rank: 9, color: '#c4d4e0' },
  { symbol: 'Zn', name: 'Zinc', rank: 8, color: '#a8bfd1' },
  { symbol: 'Fe', name: 'Iron', rank: 7, color: '#9ea8b3' },
  { symbol: 'Sn', name: 'Tin', rank: 6, color: '#c4cdd4' },
  { symbol: 'Pb', name: 'Lead', rank: 5, color: '#8f9ba8' },
  { symbol: 'H', name: '(Hydrogen)', rank: 4, isReference: true, color: '#9ce6ff' },
  { symbol: 'Cu', name: 'Copper', rank: 3, color: '#e08b53' },
  { symbol: 'Ag', name: 'Silver', rank: 2, color: '#eef4fa' },
  { symbol: 'Au', name: 'Gold', rank: 1, color: '#ffd95e' },
];

export const METAL_CATALOG: Record<Exclude<MetalSymbol, 'H' | 'Au'>, Omit<MetalCardDef, 'id'>> = {
  K: {
    symbol: 'K',
    name: 'Potassium',
    rank: 13,
    charge: 1,
    tint: 0xffe49e,
    foilColor: 0xffd54f,
    tier: 'alkali',
    hint: 'Top of the series — displaces every metal',
  },
  Na: {
    symbol: 'Na',
    name: 'Sodium',
    rank: 12,
    charge: 1,
    tint: 0xf7e1a8,
    foilColor: 0xf5c842,
    tier: 'alkali',
    hint: 'Alkali metal — highly reactive',
  },
  Ca: {
    symbol: 'Ca',
    name: 'Calcium',
    rank: 11,
    charge: 2,
    tint: 0xeae2cc,
    foilColor: 0xe6c373,
    tier: 'alkali',
    hint: 'Alkaline earth — displaces Mg and below',
  },
  Mg: {
    symbol: 'Mg',
    name: 'Magnesium',
    rank: 10,
    charge: 2,
    tint: 0xe3f0f7,
    foilColor: 0xd9ecff,
    tier: 'active',
    hint: 'Bright active metal — displaces Al and below',
  },
  Al: {
    symbol: 'Al',
    name: 'Aluminum',
    rank: 9,
    charge: 3,
    tint: 0xd6e2eb,
    foilColor: 0xc2d8eb,
    tier: 'active',
    hint: 'Light reactive metal — displaces Zn and below',
  },
  Zn: {
    symbol: 'Zn',
    name: 'Zinc',
    rank: 8,
    charge: 2,
    tint: 0xbdd0de,
    foilColor: 0x9ec0d9,
    tier: 'transition',
    hint: 'Mid-series workhorse — displaces Fe and below',
  },
  Fe: {
    symbol: 'Fe',
    name: 'Iron',
    rank: 7,
    charge: 2,
    tint: 0xb0bac4,
    foilColor: 0x9aa7b5,
    tier: 'transition',
    hint: 'Displaces Sn, Pb, H, Cu, Ag, Au',
  },
  Sn: {
    symbol: 'Sn',
    name: 'Tin',
    rank: 6,
    charge: 2,
    tint: 0xd2dbe0,
    foilColor: 0xb8c5cc,
    tier: 'transition',
    hint: 'Displaces Pb, H, Cu, Ag, Au',
  },
  Pb: {
    symbol: 'Pb',
    name: 'Lead',
    rank: 5,
    charge: 2,
    tint: 0x9ea8b5,
    foilColor: 0x8795a6,
    tier: 'transition',
    hint: 'Just above (H) — displaces H, Cu, Ag, Au',
  },
  Cu: {
    symbol: 'Cu',
    name: 'Copper',
    rank: 3,
    charge: 2,
    tint: 0xe89564,
    foilColor: 0xd97d48,
    tier: 'noble',
    hint: 'Below (H) — only displaces Ag and Au',
  },
  Ag: {
    symbol: 'Ag',
    name: 'Silver',
    rank: 2,
    charge: 1,
    tint: 0xf2f7fc,
    foilColor: 0xdce6f0,
    tier: 'noble',
    hint: 'Precious metal — only displaces Au',
  },
};

const SOLUTION_POOL: Omit<SolutionCardDef, 'id'>[] = [
  {
    formula: 'CuSO₄',
    name: 'Copper(II) Sulfate',
    targetSymbol: 'Cu',
    targetName: 'Copper',
    targetRank: 3,
    anionFormula: 'SO₄',
    anionCharge: 2,
    liquidTint: 0x3898f2,
    ingotTint: 0xe6884e,
  },
  {
    formula: 'AgNO₃',
    name: 'Silver Nitrate',
    targetSymbol: 'Ag',
    targetName: 'Silver',
    targetRank: 2,
    anionFormula: 'NO₃',
    anionCharge: 1,
    liquidTint: 0xdce9f7,
    ingotTint: 0xf0f6fc,
  },
  {
    formula: 'AuCl₃',
    name: 'Gold(III) Chloride',
    targetSymbol: 'Au',
    targetName: 'Gold',
    targetRank: 1,
    anionFormula: 'Cl',
    anionCharge: 1,
    liquidTint: 0xf0c23a,
    ingotTint: 0xffd84d,
  },
  {
    formula: 'HCl',
    name: 'Hydrochloric Acid',
    targetSymbol: 'H',
    targetName: 'Hydrogen',
    targetRank: 4,
    anionFormula: 'Cl',
    anionCharge: 1,
    liquidTint: 0xd6eb98,
    ingotTint: 0xa6ecff,
    isAcid: true,
  },
  {
    formula: 'Pb(NO₃)₂',
    name: 'Lead(II) Nitrate',
    targetSymbol: 'Pb',
    targetName: 'Lead',
    targetRank: 5,
    anionFormula: 'NO₃',
    anionCharge: 1,
    liquidTint: 0xa5b4c4,
    ingotTint: 0x9aa9b8,
  },
  {
    formula: 'SnCl₂',
    name: 'Tin(II) Chloride',
    targetSymbol: 'Sn',
    targetName: 'Tin',
    targetRank: 6,
    anionFormula: 'Cl',
    anionCharge: 1,
    liquidTint: 0xc2d1d9,
    ingotTint: 0xcdd8de,
  },
  {
    formula: 'FeCl₂',
    name: 'Iron(II) Chloride',
    targetSymbol: 'Fe',
    targetName: 'Iron',
    targetRank: 7,
    anionFormula: 'Cl',
    anionCharge: 1,
    liquidTint: 0x6fd195,
    ingotTint: 0xaab4bf,
  },
  {
    formula: 'ZnSO₄',
    name: 'Zinc Sulfate',
    targetSymbol: 'Zn',
    targetName: 'Zinc',
    targetRank: 8,
    anionFormula: 'SO₄',
    anionCharge: 2,
    liquidTint: 0xb0d9f0,
    ingotTint: 0xc2d1de,
  },
  {
    formula: 'AlCl₃',
    name: 'Aluminum Chloride',
    targetSymbol: 'Al',
    targetName: 'Aluminum',
    targetRank: 9,
    anionFormula: 'Cl',
    anionCharge: 1,
    liquidTint: 0xcde3f5,
    ingotTint: 0xd8e2eb,
  },
  {
    formula: 'MgSO₄',
    name: 'Magnesium Sulfate',
    targetSymbol: 'Mg',
    targetName: 'Magnesium',
    targetRank: 10,
    anionFormula: 'SO₄',
    anionCharge: 2,
    liquidTint: 0x8ee0d8,
    ingotTint: 0xe1ebf0,
  },
];

function shuffle<T>(arr: T[]): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

/** Build the Guild Proctor's 10-card solution deck with a friendly opening spread. */
export function createProctorDeck(): SolutionCardDef[] {
  const easy = SOLUTION_POOL.filter((s) => s.targetRank <= 4);
  const mid = SOLUTION_POOL.filter((s) => s.targetRank >= 5 && s.targetRank <= 7);
  const hard = SOLUTION_POOL.filter((s) => s.targetRank >= 8);

  const opening = [
    ...shuffle(easy).slice(0, 2),
    ...shuffle(mid).slice(0, 2),
  ];
  const rest = shuffle([
    ...easy.filter((e) => !opening.includes(e)),
    ...mid.filter((m) => !opening.includes(m)),
    ...hard,
  ]);

  return [...opening, ...rest].map((sol, idx) => ({
    ...sol,
    id: `sol_${idx}_${sol.targetSymbol}`,
  }));
}

/** Build the Player's 22-card Leather-Bound Reactivity Deck. */
export function createPlayerDeck(): MetalCardDef[] {
  const counts: Array<[Exclude<MetalSymbol, 'H' | 'Au'>, number]> = [
    ['K', 2],
    ['Na', 2],
    ['Ca', 2],
    ['Mg', 2],
    ['Al', 2],
    ['Zn', 3],
    ['Fe', 3],
    ['Sn', 2],
    ['Pb', 1],
    ['Cu', 2],
    ['Ag', 1],
  ];
  const deck: MetalCardDef[] = [];
  let seq = 0;
  for (const [sym, count] of counts) {
    const template = METAL_CATALOG[sym];
    for (let i = 0; i < count; i++) {
      deck.push({
        ...template,
        id: `met_${seq++}_${sym}`,
      });
    }
  }
  // Ensure the opening 5 cards always include a mix of reactivity tiers
  const shuffled = shuffle(deck);
  const highIdx = shuffled.findIndex((m) => m.rank >= 10);
  if (highIdx > 4) {
    [shuffled[0], shuffled[highIdx]] = [shuffled[highIdx], shuffled[0]];
  }
  const midIdx = shuffled.findIndex((m, idx) => idx > 0 && m.rank >= 7 && m.rank <= 9);
  if (midIdx > 4) {
    [shuffled[1], shuffled[midIdx]] = [shuffled[midIdx], shuffled[1]];
  }
  return shuffled;
}

function toSubscript(n: number): string {
  const map: Record<string, string> = {
    '0': '₀',
    '1': '₁',
    '2': '₂',
    '3': '₃',
    '4': '₄',
  };
  return String(n)
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('');
}

function formatSaltProduct(metal: MetalCardDef, anion: string, anionCharge: 1 | 2): string {
  const mCharge = metal.charge;
  const polyatomic = anion === 'NO₃' || anion === 'SO₄';
  const gcd = mCharge === anionCharge ? mCharge : 1;
  const mSub = anionCharge / gcd;
  const aSub = mCharge / gcd;
  const mPart = `${metal.symbol}${mSub > 1 ? toSubscript(mSub) : ''}`;
  const aPart =
    aSub > 1
      ? polyatomic
        ? `(${anion})${toSubscript(aSub)}`
        : `${anion}${toSubscript(aSub)}`
      : anion;
  return `${mPart}${aPart}`;
}

/** Generate a stoichiometrically balanced single-replacement equation string. */
export function formatReactionEquation(metal: MetalCardDef, sol: SolutionCardDef): string {
  const productSalt = formatSaltProduct(metal, sol.anionFormula, sol.anionCharge);
  if (sol.isAcid) {
    if (metal.charge === 1) {
      return `2${metal.symbol}(s) + 2HCl(aq) → 2${productSalt}(aq) + H₂(g)↑`;
    }
    if (metal.charge === 3) {
      return `2${metal.symbol}(s) + 6HCl(aq) → 2${productSalt}(aq) + 3H₂(g)↑`;
    }
    return `${metal.symbol}(s) + 2HCl(aq) → ${productSalt}(aq) + H₂(g)↑`;
  }

  // Target cation charge in each aqueous salt
  const targetChargeMap: Record<string, number> = {
    Ag: 1,
    Cu: 2,
    Pb: 2,
    Sn: 2,
    Fe: 2,
    Zn: 2,
    Mg: 2,
    Al: 3,
    Au: 3,
  };
  const mCh = metal.charge;
  const tCh = targetChargeMap[sol.targetSymbol] ?? 2;
  const aCh = sol.anionCharge;

  // Anion count in reactant salt & product salt
  const reactAnions = tCh / (tCh === aCh ? tCh : 1);
  const prodAnions = mCh / (mCh === aCh ? mCh : 1);
  const prodMetals = aCh / (mCh === aCh ? mCh : 1);
  const reactTargets = aCh / (tCh === aCh ? tCh : 1);

  const lcm = (a: number, b: number) => {
    let x = a;
    let y = b;
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return (a * b) / x;
  };

  const totalAnions = lcm(reactAnions, prodAnions);
  const solCoeff = totalAnions / reactAnions;
  const prodCoeff = totalAnions / prodAnions;
  const metalCoeff = prodCoeff * prodMetals;
  const targetCoeff = solCoeff * reactTargets;

  const c = (n: number) => (n > 1 ? String(n) : '');
  return `${c(metalCoeff)}${metal.symbol}(s) + ${c(solCoeff)}${sol.formula}(aq) → ${c(prodCoeff)}${productSalt}(aq) + ${c(targetCoeff)}${sol.targetSymbol}(s)↓`;
}

/** Evaluate a single-replacement play using the real Metal Activity Series. */
export function evaluateDisplacement(
  metal: MetalCardDef,
  solution: SolutionCardDef,
  streak: number,
  burnerBoosted: boolean
): ReactionResult {
  const valid = metal.rank > solution.targetRank;
  if (!valid) {
    const relation = metal.rank === solution.targetRank ? 'equals' : 'is less reactive than';
    return {
      valid: false,
      metal,
      solution,
      equation: `${metal.symbol}(s) + ${solution.formula}(aq) → No Reaction`,
      scoreGained: 0,
      precisionBonus: false,
      burnerBoosted: false,
      reason: `${metal.name} (${metal.symbol}) ${relation} ${solution.targetName} (${solution.targetSymbol})!`,
    };
  }

  const rankDiff = metal.rank - solution.targetRank;
  const precisionBonus = rankDiff <= 2;
  const base = 150 + (precisionBonus ? 75 : 0) + Math.min(streak, 6) * 35;
  const scoreGained = burnerBoosted ? base * 2 : base;
  const equation = formatReactionEquation(metal, solution);

  return {
    valid: true,
    metal,
    solution,
    equation,
    scoreGained,
    precisionBonus,
    burnerBoosted,
    reason: solution.isAcid
      ? `${metal.name} displaces H⁺ — effervescent H₂ gas released!`
      : `${metal.name} displaces ${solution.targetName} — pure ${solution.targetSymbol} ingot precipitated!`,
  };
}
