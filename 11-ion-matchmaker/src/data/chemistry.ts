import { CompoundOrder, IonDef, MineralExhibit } from '../types';

export const IONS: Record<string, IonDef> = {
  Na: { id: 'Na', symbol: 'Na', name: 'Sodium', charge: 1, chargeLabel: '⁺', kind: 'cation', tint: 0xff9b54 },
  K:  { id: 'K',  symbol: 'K',  name: 'Potassium', charge: 1, chargeLabel: '⁺', kind: 'cation', tint: 0xff7b7b },
  Li: { id: 'Li', symbol: 'Li', name: 'Lithium', charge: 1, chargeLabel: '⁺', kind: 'cation', tint: 0xff8fa3 },
  Ca: { id: 'Ca', symbol: 'Ca', name: 'Calcium', charge: 2, chargeLabel: '²⁺', kind: 'cation', tint: 0xffb74d },
  Mg: { id: 'Mg', symbol: 'Mg', name: 'Magnesium', charge: 2, chargeLabel: '²⁺', kind: 'cation', tint: 0xffa06b },
  Al: { id: 'Al', symbol: 'Al', name: 'Aluminum', charge: 3, chargeLabel: '³⁺', kind: 'cation', tint: 0xff6b8b },
  Fe: { id: 'Fe', symbol: 'Fe', name: 'Iron(III)', charge: 3, chargeLabel: '³⁺', kind: 'cation', tint: 0xff7043 },

  Cl: { id: 'Cl', symbol: 'Cl', name: 'Chloride', charge: -1, chargeLabel: '⁻', kind: 'anion', tint: 0x4dd0e1 },
  F:  { id: 'F',  symbol: 'F',  name: 'Fluoride', charge: -1, chargeLabel: '⁻', kind: 'anion', tint: 0x64ffda },
  Br: { id: 'Br', symbol: 'Br', name: 'Bromide', charge: -1, chargeLabel: '⁻', kind: 'anion', tint: 0x56ccf2 },
  O:  { id: 'O',  symbol: 'O',  name: 'Oxide', charge: -2, chargeLabel: '²⁻', kind: 'anion', tint: 0x40c4ff },
  S:  { id: 'S',  symbol: 'S',  name: 'Sulfide', charge: -2, chargeLabel: '²⁻', kind: 'anion', tint: 0x7c9eff },
  N:  { id: 'N',  symbol: 'N',  name: 'Nitride', charge: -3, chargeLabel: '³⁻', kind: 'anion', tint: 0x82b1ff },
  P:  { id: 'P',  symbol: 'P',  name: 'Phosphide', charge: -3, chargeLabel: '³⁻', kind: 'anion', tint: 0x64b5f6 },
};

export const CATION_IDS = ['Na', 'K', 'Li', 'Ca', 'Mg', 'Al', 'Fe'] as const;
export const ANION_IDS = ['Cl', 'F', 'Br', 'O', 'S', 'N', 'P'] as const;

const SUBSCRIPTS: Record<string, string> = {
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
    .map((ch) => SUBSCRIPTS[ch] ?? ch)
    .join('');
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function formatFormula(cation: IonDef, cCount: number, anion: IonDef, aCount: number): {
  plain: string;
  display: string;
  simplified: boolean;
} {
  const g = gcd(cCount, aCount);
  const rc = cCount / g;
  const ra = aCount / g;
  const plain = `${cation.symbol}${rc > 1 ? rc : ''}${anion.symbol}${ra > 1 ? ra : ''}`;
  const display = `${cation.symbol}${toSubscript(rc)}${anion.symbol}${toSubscript(ra)}`;
  return { plain, display, simplified: g > 1 };
}

export function getCompoundName(cation: IonDef, anion: IonDef): string {
  return `${cation.name} ${anion.name}`;
}

export function getEmpiricalRatio(cation: IonDef, anion: IonDef): { cCount: number; aCount: number } {
  const pos = Math.abs(cation.charge);
  const neg = Math.abs(anion.charge);
  const g = gcd(pos, neg);
  return { cCount: neg / g, aCount: pos / g };
}

export const MINERAL_EXHIBITS: MineralExhibit[] = [
  {
    id: 'halite',
    mineralName: 'Halite',
    compoundName: 'Sodium Chloride',
    cationId: 'Na',
    anionId: 'Cl',
    formulaPlain: 'NaCl',
    formulaDisplay: 'NaCl',
    fact: 'Cubic rock salt crystals formed by 1:1 Na⁺ and Cl⁻ lattices.',
    cost: 30,
    sheetKey: 'mineral_gems_1',
    sheetUrl: 'assets/sprites/mineral_gems_4x1.png',
    frameIndex: 0,
    accentHex: '#d9f4ff',
  },
  {
    id: 'sylvite',
    mineralName: 'Sylvite',
    compoundName: 'Potassium Chloride',
    cationId: 'K',
    anionId: 'Cl',
    formulaPlain: 'KCl',
    formulaDisplay: 'KCl',
    fact: 'Luminous evaporite prism prized for its crisp cubic cleavage.',
    cost: 40,
    sheetKey: 'mineral_gems_2',
    sheetUrl: 'assets/sprites/mineral_gems_2_4x1.png',
    frameIndex: 1,
    accentHex: '#66f2ff',
  },
  {
    id: 'fluorite',
    mineralName: 'Fluorite',
    compoundName: 'Calcium Fluoride',
    cationId: 'Ca',
    anionId: 'F',
    formulaPlain: 'CaF2',
    formulaDisplay: 'CaF₂',
    fact: 'Glows violet-green under UV light; Ca²⁺ balances two F⁻ ions.',
    cost: 45,
    sheetKey: 'mineral_gems_1',
    sheetUrl: 'assets/sprites/mineral_gems_4x1.png',
    frameIndex: 1,
    accentHex: '#b87dff',
  },
  {
    id: 'periclase',
    mineralName: 'Periclase',
    compoundName: 'Magnesium Oxide',
    cationId: 'Mg',
    anionId: 'O',
    formulaPlain: 'MgO',
    formulaDisplay: 'MgO',
    fact: 'High-melting refractory mineral balancing Mg²⁺ with O²⁻.',
    cost: 50,
    sheetKey: 'mineral_gems_2',
    sheetUrl: 'assets/sprites/mineral_gems_2_4x1.png',
    frameIndex: 0,
    accentHex: '#63ff9c',
  },
  {
    id: 'oldhamite',
    mineralName: 'Oldhamite',
    compoundName: 'Calcium Sulfide',
    cationId: 'Ca',
    anionId: 'S',
    formulaPlain: 'CaS',
    formulaDisplay: 'CaS',
    fact: 'Rare golden-amber meteorite mineral pairing Ca²⁺ and S²⁻.',
    cost: 60,
    sheetKey: 'mineral_gems_1',
    sheetUrl: 'assets/sprites/mineral_gems_4x1.png',
    frameIndex: 3,
    accentHex: '#ffd166',
  },
  {
    id: 'aluminite',
    mineralName: 'Nitride Geode',
    compoundName: 'Aluminum Nitride',
    cationId: 'Al',
    anionId: 'N',
    formulaPlain: 'AlN',
    formulaDisplay: 'AlN',
    fact: 'Ultra-hard violet ceramic crystal where Al³⁺ locks 1:1 with N³⁻.',
    cost: 65,
    sheetKey: 'mineral_gems_2',
    sheetUrl: 'assets/sprites/mineral_gems_2_4x1.png',
    frameIndex: 2,
    accentHex: '#c78cff',
  },
  {
    id: 'corundum',
    mineralName: 'Ruby Corundum',
    compoundName: 'Aluminum Oxide',
    cationId: 'Al',
    anionId: 'O',
    formulaPlain: 'Al2O3',
    formulaDisplay: 'Al₂O₃',
    fact: 'Crimson gemstone spire: two Al³⁺ (+6) match three O²⁻ (−6)!',
    cost: 75,
    sheetKey: 'mineral_gems_1',
    sheetUrl: 'assets/sprites/mineral_gems_4x1.png',
    frameIndex: 2,
    accentHex: '#ff5c8a',
  },
  {
    id: 'calcnitride',
    mineralName: 'Star Prism',
    compoundName: 'Calcium Nitride',
    cationId: 'Ca',
    anionId: 'N',
    formulaPlain: 'Ca3N2',
    formulaDisplay: 'Ca₃N₂',
    fact: 'Master-tier ionic lattice: three Ca²⁺ (+6) meet two N³⁻ (−6).',
    cost: 90,
    sheetKey: 'mineral_gems_2',
    sheetUrl: 'assets/sprites/mineral_gems_2_4x1.png',
    frameIndex: 3,
    accentHex: '#eef8ff',
  },
];

// Curated progression ladder of orders from simple 1:1 to 2:3 ratios
const ORDER_SEQUENCE: Array<{ c: string; a: string; bonus: number }> = [
  { c: 'Na', a: 'Cl', bonus: 15 }, // NaCl (1:1)
  { c: 'Ca', a: 'Cl', bonus: 20 }, // CaCl2 (1:2)
  { c: 'Mg', a: 'O',  bonus: 20 }, // MgO (1:1, 2+/2-)
  { c: 'Ca', a: 'F',  bonus: 25 }, // CaF2 (1:2)
  { c: 'Na', a: 'O',  bonus: 25 }, // Na2O (2:1)
  { c: 'Al', a: 'Cl', bonus: 30 }, // AlCl3 (1:3)
  { c: 'K',  a: 'S',  bonus: 25 }, // K2S (2:1)
  { c: 'Al', a: 'O',  bonus: 40 }, // Al2O3 (2:3)
  { c: 'Ca', a: 'S',  bonus: 25 }, // CaS (1:1)
  { c: 'Al', a: 'N',  bonus: 30 }, // AlN (1:1, 3+/3-)
  { c: 'Mg', a: 'Br', bonus: 25 }, // MgBr2 (1:2)
  { c: 'Ca', a: 'N',  bonus: 45 }, // Ca3N2 (3:2)
  { c: 'Fe', a: 'O',  bonus: 40 }, // Fe2O3 (2:3)
  { c: 'K',  a: 'Cl', bonus: 20 }, // KCl (1:1)
  { c: 'Li', a: 'N',  bonus: 35 }, // Li3N (3:1)
  { c: 'Mg', a: 'P',  bonus: 45 }, // Mg3P2 (3:2)
];

export function buildOrder(roundIndex: number): CompoundOrder {
  const entry = ORDER_SEQUENCE[roundIndex % ORDER_SEQUENCE.length];
  const cation = IONS[entry.c];
  const anion = IONS[entry.a];
  const ratio = getEmpiricalRatio(cation, anion);
  const { plain, display } = formatFormula(cation, ratio.cCount, anion, ratio.aCount);
  const mineral = MINERAL_EXHIBITS.find((m) => m.formulaPlain === plain);
  return {
    cationId: cation.id,
    anionId: anion.id,
    compoundName: getCompoundName(cation, anion),
    formulaDisplay: display,
    formulaPlain: plain,
    bonusGems: entry.bonus,
    mineralId: mineral?.id,
  };
}

export function buildTrayForOrder(order: CompoundOrder): { cations: IonDef[]; anions: IonDef[] } {
  const targetC = IONS[order.cationId];
  const targetA = IONS[order.anionId];

  const otherCations = CATION_IDS.filter((id) => id !== order.cationId).map((id) => IONS[id]);
  const otherAnions = ANION_IDS.filter((id) => id !== order.anionId).map((id) => IONS[id]);

  // Pick 2 distinct extra cations with varied charges
  const pickedC: IonDef[] = [targetC];
  for (const c of shuffleCopy(otherCations)) {
    if (pickedC.length >= 3) break;
    if (!pickedC.some((x) => x.charge === c.charge) || pickedC.length === 2) {
      pickedC.push(c);
    }
  }
  while (pickedC.length < 3) {
    const next = otherCations.find((c) => !pickedC.includes(c));
    if (!next) break;
    pickedC.push(next);
  }

  // Pick 2 distinct extra anions with varied charges
  const pickedA: IonDef[] = [targetA];
  for (const a of shuffleCopy(otherAnions)) {
    if (pickedA.length >= 3) break;
    if (!pickedA.some((x) => x.charge === a.charge) || pickedA.length === 2) {
      pickedA.push(a);
    }
  }
  while (pickedA.length < 3) {
    const next = otherAnions.find((a) => !pickedA.includes(a));
    if (!next) break;
    pickedA.push(next);
  }

  // Sort neatly by charge magnitude
  pickedC.sort((a, b) => a.charge - b.charge || a.symbol.localeCompare(b.symbol));
  pickedA.sort((a, b) => b.charge - a.charge || a.symbol.localeCompare(b.symbol));

  return { cations: pickedC, anions: pickedA };
}

function shuffleCopy<T>(arr: readonly T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function evaluatePad(ions: IonDef[]): {
  netCharge: number;
  cationTypes: IonDef[];
  anionTypes: IonDef[];
  cationCount: number;
  anionCount: number;
  isValidNeutral: boolean;
  reason: string;
  formulaPlain: string;
  formulaDisplay: string;
  compoundName: string;
  simplified: boolean;
} {
  let netCharge = 0;
  const cationMap = new Map<string, { def: IonDef; count: number }>();
  const anionMap = new Map<string, { def: IonDef; count: number }>();

  for (const ion of ions) {
    netCharge += ion.charge;
    if (ion.kind === 'cation') {
      const prev = cationMap.get(ion.id);
      cationMap.set(ion.id, { def: ion, count: (prev?.count ?? 0) + 1 });
    } else {
      const prev = anionMap.get(ion.id);
      anionMap.set(ion.id, { def: ion, count: (prev?.count ?? 0) + 1 });
    }
  }

  const cationTypes = [...cationMap.values()].map((v) => v.def);
  const anionTypes = [...anionMap.values()].map((v) => v.def);
  const cationCount = [...cationMap.values()].reduce((s, v) => s + v.count, 0);
  const anionCount = [...anionMap.values()].reduce((s, v) => s + v.count, 0);

  if (ions.length === 0) {
    return {
      netCharge: 0,
      cationTypes,
      anionTypes,
      cationCount,
      anionCount,
      isValidNeutral: false,
      reason: 'Place metal (+) and nonmetal (−) ions!',
      formulaPlain: '',
      formulaDisplay: '',
      compoundName: '',
      simplified: false,
    };
  }

  if (cationTypes.length > 1 || anionTypes.length > 1) {
    return {
      netCharge,
      cationTypes,
      anionTypes,
      cationCount,
      anionCount,
      isValidNeutral: false,
      reason: 'Pair one metal type with one nonmetal type!',
      formulaPlain: '',
      formulaDisplay: '',
      compoundName: '',
      simplified: false,
    };
  }

  if (cationTypes.length === 0) {
    return {
      netCharge,
      cationTypes,
      anionTypes,
      cationCount,
      anionCount,
      isValidNeutral: false,
      reason: 'Add a positive metal cation (+)!',
      formulaPlain: '',
      formulaDisplay: '',
      compoundName: '',
      simplified: false,
    };
  }

  if (anionTypes.length === 0) {
    return {
      netCharge,
      cationTypes,
      anionTypes,
      cationCount,
      anionCount,
      isValidNeutral: false,
      reason: 'Add a negative nonmetal anion (−)!',
      formulaPlain: '',
      formulaDisplay: '',
      compoundName: '',
      simplified: false,
    };
  }

  if (netCharge !== 0) {
    const signStr = netCharge > 0 ? `+${netCharge}` : `${netCharge}`;
    const needStr = netCharge > 0 ? `−${netCharge}` : `+${Math.abs(netCharge)}`;
    return {
      netCharge,
      cationTypes,
      anionTypes,
      cationCount,
      anionCount,
      isValidNeutral: false,
      reason: `Net charge ${signStr} — needs ${needStr} to reach 0!`,
      formulaPlain: '',
      formulaDisplay: '',
      compoundName: '',
      simplified: false,
    };
  }

  const cDef = cationTypes[0];
  const aDef = anionTypes[0];
  const fmt = formatFormula(cDef, cationCount, aDef, anionCount);
  return {
    netCharge: 0,
    cationTypes,
    anionTypes,
    cationCount,
    anionCount,
    isValidNeutral: true,
    reason: 'Balanced! Ready to bond!',
    formulaPlain: fmt.plain,
    formulaDisplay: fmt.display,
    compoundName: getCompoundName(cDef, aDef),
    simplified: fmt.simplified,
  };
}
