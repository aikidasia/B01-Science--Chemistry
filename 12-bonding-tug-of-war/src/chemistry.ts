import { AtomEntity, BondEntity, BondPolarity, ElementDef, ElementSymbol, TargetMolecule } from './types';

export const ELEMENTS: Record<ElementSymbol, ElementDef> = {
  H: {
    symbol: 'H',
    name: 'Hydrogen',
    atomicNumber: 1,
    valenceElectrons: 1,
    targetShell: 2,
    electronegativity: 2.1,
    radius: 26,
    coreColor: '#38bdf8',
    accentColor: '#bae6fd',
    glowColor: 'rgba(56, 189, 248, 0.45)',
  },
  C: {
    symbol: 'C',
    name: 'Carbon',
    atomicNumber: 6,
    valenceElectrons: 4,
    targetShell: 8,
    electronegativity: 2.5,
    radius: 34,
    coreColor: '#64748b',
    accentColor: '#e2e8f0',
    glowColor: 'rgba(148, 163, 184, 0.4)',
  },
  N: {
    symbol: 'N',
    name: 'Nitrogen',
    atomicNumber: 7,
    valenceElectrons: 5,
    targetShell: 8,
    electronegativity: 3.0,
    radius: 33,
    coreColor: '#6366f1',
    accentColor: '#c7d2fe',
    glowColor: 'rgba(99, 102, 241, 0.45)',
  },
  O: {
    symbol: 'O',
    name: 'Oxygen',
    atomicNumber: 8,
    valenceElectrons: 6,
    targetShell: 8,
    electronegativity: 3.5,
    radius: 32,
    coreColor: '#f43f5e',
    accentColor: '#fecdd3',
    glowColor: 'rgba(244, 63, 94, 0.45)',
  },
  F: {
    symbol: 'F',
    name: 'Fluorine',
    atomicNumber: 9,
    valenceElectrons: 7,
    targetShell: 8,
    electronegativity: 4.0,
    radius: 30,
    coreColor: '#a3e635',
    accentColor: '#ecfccb',
    glowColor: 'rgba(163, 230, 53, 0.45)',
  },
  Cl: {
    symbol: 'Cl',
    name: 'Chlorine',
    atomicNumber: 17,
    valenceElectrons: 7,
    targetShell: 8,
    electronegativity: 3.0,
    radius: 35,
    coreColor: '#10b981',
    accentColor: '#a7f3d0',
    glowColor: 'rgba(16, 185, 129, 0.45)',
  },
  S: {
    symbol: 'S',
    name: 'Sulfur',
    atomicNumber: 16,
    valenceElectrons: 6,
    targetShell: 8,
    electronegativity: 2.5,
    radius: 35,
    coreColor: '#eab308',
    accentColor: '#fef08a',
    glowColor: 'rgba(234, 179, 8, 0.45)',
  },
  P: {
    symbol: 'P',
    name: 'Phosphorus',
    atomicNumber: 15,
    valenceElectrons: 5,
    targetShell: 8,
    electronegativity: 2.1,
    radius: 35,
    coreColor: '#fb923c',
    accentColor: '#fed7aa',
    glowColor: 'rgba(251, 146, 60, 0.45)',
  },
};

export const SANDBOX_ELEMENTS: ElementSymbol[] = ['H', 'C', 'N', 'O', 'F', 'Cl', 'S', 'P'];

export function computeBondPolarity(enA: number, enB: number): {
  deltaEN: number;
  polarity: BondPolarity;
  pullDir: number;
} {
  const diff = enB - enA;
  const deltaEN = Math.round(Math.abs(diff) * 100) / 100;
  let polarity: BondPolarity = 'nonpolar';
  if (deltaEN >= 1.7) {
    polarity = 'ionic';
  } else if (deltaEN >= 0.4) {
    polarity = 'polar';
  }
  const pullDir = Math.abs(diff) < 0.05 ? 0 : diff > 0 ? 1 : -1;
  return { deltaEN, polarity, pullDir };
}

export function getPolarityLabel(polarity: BondPolarity): string {
  if (polarity === 'nonpolar') return 'NONPOLAR';
  if (polarity === 'polar') return 'POLAR';
  return 'IONIC PULL';
}

export function getRestLength(order: 1 | 2 | 3, rA: number, rB: number): number {
  const base = rA + rB;
  if (order === 3) return base + 42;
  if (order === 2) return base + 56;
  return base + 74;
}

export function getBondStiffness(order: 1 | 2 | 3): number {
  if (order === 3) return 15.5;
  if (order === 2) return 11.5;
  return 8.0;
}

/**
 * Recompute each atom's electron count, octet satisfaction, and over-bonding status.
 */
export function evaluateAtomOctets(atoms: AtomEntity[], bonds: BondEntity[]): void {
  const bondOrderSum = new Map<number, number>();
  for (const a of atoms) {
    bondOrderSum.set(a.id, 0);
  }
  for (const b of bonds) {
    bondOrderSum.set(b.atomA, (bondOrderSum.get(b.atomA) ?? 0) + b.order);
    bondOrderSum.set(b.atomB, (bondOrderSum.get(b.atomB) ?? 0) + b.order);
  }
  for (const a of atoms) {
    const def = ELEMENTS[a.element];
    const orders = bondOrderSum.get(a.id) ?? 0;
    // Each covalent bond adds 1 shared electron from the partner atom to this atom's valence count.
    // Total shared electrons in bonds = orders * 2; total electrons in shell = valence + orders.
    a.sharedElectrons = orders * 2;
    a.totalElectrons = def.valenceElectrons + orders;
    a.isSatisfied = a.totalElectrons === def.targetShell;
    a.isOverbonded = a.totalElectrons > def.targetShell;
  }
}

export interface MoleculeComponent {
  atomIds: number[];
  bondIds: number[];
  composition: Partial<Record<ElementSymbol, number>>;
  allSatisfied: boolean;
  hasHighStress: boolean;
  centerX: number;
  centerY: number;
  formula: string;
}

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

function toSubscript(n: number): string {
  if (n <= 1) return '';
  return String(n)
    .split('')
    .map((d) => SUBSCRIPTS[d] ?? d)
    .join('');
}

export function formatFormula(comp: Partial<Record<ElementSymbol, number>>): string {
  const keys = Object.keys(comp) as ElementSymbol[];
  // Standard Hill-ish ordering for small covalent molecules
  const order: ElementSymbol[] = ['C', 'H', 'N', 'P', 'S', 'O', 'Cl', 'F'];
  // Special common forms: H2O, HCl, HF, NH3, CH4, HCN, CO2
  const sorted = keys.sort((a, b) => {
    if (comp.C) {
      return order.indexOf(a) - order.indexOf(b);
    }
    // Without Carbon: H first for H2O, HCl, HF; N first for NH3
    if (comp.N && comp.H && keys.length === 2) {
      return a === 'N' ? -1 : 1;
    }
    if (a === 'H' && b !== 'H') return -1;
    if (b === 'H' && a !== 'H') return 1;
    return order.indexOf(a) - order.indexOf(b);
  });
  return sorted.map((el) => `${el}${toSubscript(comp[el] ?? 0)}`).join('');
}

/**
 * Find connected components of bonded atoms and check whether target molecules are stabilized.
 */
export function analyzeMolecules(
  atoms: AtomEntity[],
  bonds: BondEntity[],
  targets: TargetMolecule[]
): MoleculeComponent[] {
  const atomMap = new Map<number, AtomEntity>();
  const adj = new Map<number, BondEntity[]>();
  for (const a of atoms) {
    atomMap.set(a.id, a);
    adj.set(a.id, []);
  }
  for (const b of bonds) {
    adj.get(b.atomA)?.push(b);
    adj.get(b.atomB)?.push(b);
  }

  const visited = new Set<number>();
  const components: MoleculeComponent[] = [];

  for (const a of atoms) {
    if (visited.has(a.id)) continue;
    const queue = [a.id];
    visited.add(a.id);
    const atomIds: number[] = [];
    const bondIdSet = new Set<number>();

    while (queue.length > 0) {
      const cur = queue.shift()!;
      atomIds.push(cur);
      const edges = adj.get(cur) ?? [];
      for (const e of edges) {
        bondIdSet.add(e.id);
        const next = e.atomA === cur ? e.atomB : e.atomA;
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }

    if (atomIds.length < 2) continue;

    const comp: Partial<Record<ElementSymbol, number>> = {};
    let allSatisfied = true;
    let cx = 0;
    let cy = 0;
    for (const id of atomIds) {
      const atom = atomMap.get(id)!;
      comp[atom.element] = (comp[atom.element] ?? 0) + 1;
      if (!atom.isSatisfied || atom.isOverbonded) {
        allSatisfied = false;
      }
      cx += atom.x;
      cy += atom.y;
    }

    let hasHighStress = false;
    const bondIds = Array.from(bondIdSet);
    for (const bid of bondIds) {
      const bond = bonds.find((b) => b.id === bid);
      if (bond && bond.stress > 0.55) {
        hasHighStress = true;
      }
    }

    components.push({
      atomIds,
      bondIds,
      composition: comp,
      allSatisfied,
      hasHighStress,
      centerX: cx / atomIds.length,
      centerY: cy / atomIds.length,
      formula: formatFormula(comp),
    });
  }

  // Match components to targets (1-to-1)
  const usedComponents = new Set<number>();
  for (const t of targets) {
    t.satisfied = false;
    for (let i = 0; i < components.length; i++) {
      if (usedComponents.has(i)) continue;
      const c = components[i];
      if (!c.allSatisfied || c.hasHighStress) continue;
      if (compositionsMatch(c.composition, t.composition)) {
        t.satisfied = true;
        usedComponents.add(i);
        break;
      }
    }
  }

  return components;
}

function compositionsMatch(
  a: Partial<Record<ElementSymbol, number>>,
  b: Partial<Record<ElementSymbol, number>>
): boolean {
  const keysA = Object.keys(a) as ElementSymbol[];
  const keysB = Object.keys(b) as ElementSymbol[];
  if (keysA.length !== keysB.length) return false;
  for (const k of keysA) {
    if ((a[k] ?? 0) !== (b[k] ?? 0)) return false;
  }
  return true;
}
