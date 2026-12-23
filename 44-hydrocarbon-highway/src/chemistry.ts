import type { BondEdge, CarbonNode, FuelOrder, MoleculeAnalysis } from './types';

const ROOT_NAMES: Record<number, string> = {
  1: 'meth',
  2: 'eth',
  3: 'prop',
  4: 'but',
  5: 'pent',
  6: 'hex',
  7: 'hept',
  8: 'oct',
  9: 'non',
  10: 'dec',
  11: 'undec',
  12: 'dodec',
};

const MULTIPLIERS: Record<number, string> = {
  1: '',
  2: 'di',
  3: 'tri',
  4: 'tetra',
  5: 'penta',
  6: 'hexa',
};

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
  return String(n)
    .split('')
    .map((ch) => SUBSCRIPTS[ch] ?? ch)
    .join('');
}

const COMMON_ALIASES: Record<string, string> = {
  '2-methylpropane': 'Isobutane',
  '2-methylbutane': 'Isopentane',
  '2,2-dimethylpropane': 'Neopentane',
  '2-methylpropene': 'Isobutene',
  'ethene': 'Ethylene',
  'ethyne': 'Acetylene',
};

// Experimental physical properties (Boiling Point °C, Research Octane Number)
const KNOWN_PROPERTIES: Record<string, { bp: number; ron: number }> = {
  'methane': { bp: -161.5, ron: 120 },
  'ethane': { bp: -88.6, ron: 115 },
  'propane': { bp: -42.1, ron: 112 },
  'butane': { bp: -0.5, ron: 94 },
  '2-methylpropane': { bp: -11.7, ron: 102 },
  'pentane': { bp: 36.1, ron: 62 },
  '2-methylbutane': { bp: 27.8, ron: 92 },
  '2,2-dimethylpropane': { bp: 9.5, ron: 85 },
  'hexane': { bp: 68.7, ron: 25 },
  '2-methylpentane': { bp: 60.3, ron: 73 },
  '3-methylpentane': { bp: 63.3, ron: 75 },
  '2,2-dimethylbutane': { bp: 49.7, ron: 92 },
  '2,3-dimethylbutane': { bp: 58.0, ron: 103 },
  'heptane': { bp: 98.4, ron: 0 },
  'octane': { bp: 125.6, ron: -18 },
  'ethene': { bp: -103.7, ron: 100 },
  'propene': { bp: -47.6, ron: 102 },
  '1-butene': { bp: -6.3, ron: 97 },
  '2-butene': { bp: 3.7, ron: 100 },
  '2-methylpropene': { bp: -6.9, ron: 105 },
  '1-pentene': { bp: 30.0, ron: 91 },
  '2-pentene': { bp: 36.9, ron: 98 },
  '1,3-butadiene': { bp: -4.4, ron: 104 },
  'ethyne': { bp: -84.0, ron: 95 },
  'propyne': { bp: -23.2, ron: 96 },
  '1-butyne': { bp: 8.1, ron: 95 },
  '2-butyne': { bp: 27.0, ron: 99 },
  '1-pentyne': { bp: 40.2, ron: 89 },
  '2-pentyne': { bp: 56.1, ron: 94 },
  'cyclobutane': { bp: 12.5, ron: 98 },
  'cyclobutene': { bp: 2.0, ron: 101 },
  'cyclopentane': { bp: 49.3, ron: 101 },
  'cyclohexane': { bp: 80.7, ron: 83 },
  'cyclohexene': { bp: 83.0, ron: 84 },
  'methylcyclobutane': { bp: 36.3, ron: 96 },
};

interface AdjEntry {
  to: string;
  order: 1 | 2 | 3;
}

function buildAdj(nodes: CarbonNode[], bonds: BondEdge[]): Map<string, AdjEntry[]> {
  const adj = new Map<string, AdjEntry[]>();
  for (const n of nodes) adj.set(n.id, []);
  for (const b of bonds) {
    if (adj.has(b.a) && adj.has(b.b)) {
      adj.get(b.a)!.push({ to: b.b, order: b.order });
      adj.get(b.b)!.push({ to: b.a, order: b.order });
    }
  }
  return adj;
}

export function getCarbonBondOrderSum(nodeId: string, bonds: BondEdge[]): number {
  let sum = 0;
  for (const b of bonds) {
    if (b.a === nodeId || b.b === nodeId) sum += b.order;
  }
  return sum;
}

function isConnected(nodes: CarbonNode[], adj: Map<string, AdjEntry[]>): boolean {
  if (nodes.length <= 1) return true;
  const visited = new Set<string>();
  const queue: string[] = [nodes[0].id];
  visited.add(nodes[0].id);
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const edge of adj.get(cur) ?? []) {
      if (!visited.has(edge.to)) {
        visited.add(edge.to);
        queue.push(edge.to);
      }
    }
  }
  return visited.size === nodes.length;
}

function findPrimaryCycle(nodes: CarbonNode[], adj: Map<string, AdjEntry[]>): string[] | null {
  // Find a simple cycle via DFS
  const parent = new Map<string, string | null>();
  const state = new Map<string, number>(); // 0 unvisited, 1 visiting, 2 done
  let bestCycle: string[] | null = null;

  const dfs = (u: string, p: string | null, stack: string[]) => {
    state.set(u, 1);
    parent.set(u, p);
    stack.push(u);
    for (const edge of adj.get(u) ?? []) {
      if (edge.to === p) continue;
      if (state.get(edge.to) === 1) {
        const idx = stack.indexOf(edge.to);
        if (idx >= 0) {
          const cycle = stack.slice(idx);
          if (!bestCycle || cycle.length > bestCycle.length) {
            bestCycle = cycle;
          }
        }
      } else if (!state.get(edge.to)) {
        dfs(edge.to, u, stack);
      }
    }
    stack.pop();
    state.set(u, 2);
  };

  for (const n of nodes) {
    if (!state.get(n.id)) {
      dfs(n.id, null, []);
    }
  }
  return bestCycle;
}

function getEdgeOrder(adj: Map<string, AdjEntry[]>, a: string, b: string): number {
  const list = adj.get(a);
  if (!list) return 0;
  for (const e of list) {
    if (e.to === b) return e.order;
  }
  return 0;
}

function compareLex(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return a.length - b.length;
}

function rootName(n: number): string {
  return ROOT_NAMES[n] ?? `C${n}-`;
}

function substituentName(size: number): string {
  if (size === 1) return 'methyl';
  if (size === 2) return 'ethyl';
  if (size === 3) return 'propyl';
  if (size === 4) return 'butyl';
  return `${rootName(size)}yl`;
}

function formatSubstituents(subs: Array<{ locant: number; name: string }>): string {
  if (subs.length === 0) return '';
  const grouped = new Map<string, number[]>();
  for (const s of subs) {
    if (!grouped.has(s.name)) grouped.set(s.name, []);
    grouped.get(s.name)!.push(s.locant);
  }
  const names = Array.from(grouped.keys()).sort();
  const parts: string[] = [];
  for (const name of names) {
    const locs = grouped.get(name)!.sort((a, b) => a - b);
    const mult = MULTIPLIERS[locs.length] ?? `${locs.length}-`;
    parts.push(`${locs.join(',')}-${mult}${name}`);
  }
  return parts.join('-');
}

function countSubtreeSize(start: string, blocked: Set<string>, adj: Map<string, AdjEntry[]>): number {
  const visited = new Set<string>(blocked);
  const queue = [start];
  visited.add(start);
  let count = 0;
  while (queue.length > 0) {
    const cur = queue.shift()!;
    count++;
    for (const e of adj.get(cur) ?? []) {
      if (!visited.has(e.to)) {
        visited.add(e.to);
        queue.push(e.to);
      }
    }
  }
  return count;
}

function nameAcyclic(
  nodes: CarbonNode[],
  adj: Map<string, AdjEntry[]>
): { name: string; longestChain: number; family: MoleculeAnalysis['family'] } {
  if (nodes.length === 1) {
    return { name: 'methane', longestChain: 1, family: 'Alkane' };
  }

  // Enumerate all simple paths in this tree (for <= 15 carbons this is tiny & exact!)
  const paths: string[][] = [];
  const dfsPath = (cur: string, path: string[], visited: Set<string>) => {
    let extended = false;
    for (const e of adj.get(cur) ?? []) {
      if (!visited.has(e.to)) {
        extended = true;
        visited.add(e.to);
        path.push(e.to);
        dfsPath(e.to, path, visited);
        path.pop();
        visited.delete(e.to);
      }
    }
    if (!extended && path.length >= 2) {
      paths.push([...path]);
    }
  };

  for (const n of nodes) {
    if ((adj.get(n.id)?.length ?? 0) <= 1) {
      const visited = new Set<string>([n.id]);
      dfsPath(n.id, [n.id], visited);
    }
  }

  // Score each candidate directed main chain by IUPAC rules:
  // 1. Most multiple bonds included
  // 2. Longest carbon chain
  // 3. Most substituents attached
  // 4. Lowest multiple bond locants
  // 5. Lowest substituent locants
  interface ChainEval {
    path: string[];
    multiCount: number;
    length: number;
    doubleLocs: number[];
    tripleLocs: number[];
    allMultiLocs: number[];
    subs: Array<{ locant: number; name: string }>;
    subLocs: number[];
  }

  const evalChain = (path: string[]): ChainEval => {
    const inChain = new Set(path);
    const doubleLocs: number[] = [];
    const tripleLocs: number[] = [];
    for (let i = 0; i < path.length - 1; i++) {
      const order = getEdgeOrder(adj, path[i], path[i + 1]);
      if (order === 2) doubleLocs.push(i + 1);
      else if (order === 3) tripleLocs.push(i + 1);
    }
    const allMultiLocs = [...doubleLocs, ...tripleLocs].sort((a, b) => a - b);
    const subs: Array<{ locant: number; name: string }> = [];
    for (let i = 0; i < path.length; i++) {
      const u = path[i];
      for (const e of adj.get(u) ?? []) {
        if (!inChain.has(e.to)) {
          const size = countSubtreeSize(e.to, inChain, adj);
          subs.push({ locant: i + 1, name: substituentName(size) });
        }
      }
    }
    const subLocs = subs.map((s) => s.locant).sort((a, b) => a - b);
    return {
      path,
      multiCount: allMultiLocs.length,
      length: path.length,
      doubleLocs,
      tripleLocs,
      allMultiLocs,
      subs,
      subLocs,
    };
  };

  let best: ChainEval | null = null;
  for (const p of paths) {
    const cand = evalChain(p);
    if (!best) {
      best = cand;
      continue;
    }
    if (cand.multiCount !== best.multiCount) {
      if (cand.multiCount > best.multiCount) best = cand;
      continue;
    }
    if (cand.length !== best.length) {
      if (cand.length > best.length) best = cand;
      continue;
    }
    if (cand.subs.length !== best.subs.length) {
      if (cand.subs.length > best.subs.length) best = cand;
      continue;
    }
    const cmpMulti = compareLex(cand.allMultiLocs, best.allMultiLocs);
    if (cmpMulti !== 0) {
      if (cmpMulti < 0) best = cand;
      continue;
    }
    const cmpSub = compareLex(cand.subLocs, best.subLocs);
    if (cmpSub < 0) {
      best = cand;
    }
  }

  if (!best) {
    return { name: `${rootName(nodes.length)}ane`, longestChain: nodes.length, family: 'Alkane' };
  }

  const root = rootName(best.length);
  const subPrefix = formatSubstituents(best.subs);

  // Suffix assembly
  let suffix = 'ane';
  let family: MoleculeAnalysis['family'] = 'Alkane';

  if (best.doubleLocs.length > 0 && best.tripleLocs.length === 0) {
    family = best.doubleLocs.length > 1 ? 'Polyene' : 'Alkene';
    if (best.doubleLocs.length === 1) {
      // Omit locant for ethene and propene
      if (best.length <= 3) {
        suffix = 'ene';
      } else {
        const loc = best.doubleLocs[0];
        const base = `${loc}-${root}ene`;
        return {
          name: subPrefix ? `${subPrefix}-${base}` : base,
          longestChain: best.length,
          family,
        };
      }
    } else {
      const mult = MULTIPLIERS[best.doubleLocs.length] ?? '';
      const locStr = best.doubleLocs.join(',');
      const base = `${locStr}-${root}a${mult}ene`;
      return {
        name: subPrefix ? `${subPrefix}-${base}` : base,
        longestChain: best.length,
        family,
      };
    }
  } else if (best.tripleLocs.length > 0 && best.doubleLocs.length === 0) {
    family = 'Alkyne';
    if (best.tripleLocs.length === 1) {
      if (best.length <= 3) {
        suffix = 'yne';
      } else {
        const loc = best.tripleLocs[0];
        const base = `${loc}-${root}yne`;
        return {
          name: subPrefix ? `${subPrefix}-${base}` : base,
          longestChain: best.length,
          family,
        };
      }
    } else {
      const mult = MULTIPLIERS[best.tripleLocs.length] ?? '';
      const locStr = best.tripleLocs.join(',');
      const base = `${locStr}-${root}a${mult}yne`;
      return {
        name: subPrefix ? `${subPrefix}-${base}` : base,
        longestChain: best.length,
        family,
      };
    }
  } else if (best.doubleLocs.length > 0 && best.tripleLocs.length > 0) {
    family = 'Polyene';
    const dStr = best.doubleLocs.join(',');
    const tStr = best.tripleLocs.join(',');
    const base = `${root}-${dStr}-en-${tStr}-yne`;
    return {
      name: subPrefix ? `${subPrefix}-${base}` : base,
      longestChain: best.length,
      family,
    };
  }

  return {
    name: `${subPrefix}${root}${suffix}`,
    longestChain: best.length,
    family,
  };
}

function nameCyclic(
  cycle: string[],
  nodes: CarbonNode[],
  adj: Map<string, AdjEntry[]>
): { name: string; family: MoleculeAnalysis['family'] } {
  const ringSet = new Set(cycle);
  let doubleCount = 0;
  for (let i = 0; i < cycle.length; i++) {
    const next = cycle[(i + 1) % cycle.length];
    if (getEdgeOrder(adj, cycle[i], next) === 2) doubleCount++;
  }

  const root = `cyclo${rootName(cycle.length)}`;
  const suffix = doubleCount === 0 ? 'ane' : doubleCount === 1 ? 'ene' : `a${MULTIPLIERS[doubleCount] ?? ''}ene`;
  const family: MoleculeAnalysis['family'] = doubleCount > 0 ? 'Cycloalkene' : 'Cycloalkane';

  const subs: Array<{ locant: number; name: string }> = [];
  for (let i = 0; i < cycle.length; i++) {
    const u = cycle[i];
    for (const e of adj.get(u) ?? []) {
      if (!ringSet.has(e.to)) {
        const size = countSubtreeSize(e.to, ringSet, adj);
        subs.push({ locant: i + 1, name: substituentName(size) });
      }
    }
  }

  if (subs.length === 0) {
    return { name: `${root}${suffix}`, family };
  }
  if (subs.length === 1 && doubleCount === 0) {
    return { name: `${subs[0].name}${root}${suffix}`, family };
  }
  const subPrefix = formatSubstituents(subs);
  return { name: `${subPrefix}${root}${suffix}`, family };
}

function computePhysicalProperties(
  iupacLower: string,
  carbonCount: number,
  branchCount: number,
  hasRing: boolean,
  doubleBondCount: number,
  tripleBondCount: number
): { bp: number; ron: number } {
  const known = KNOWN_PROPERTIES[iupacLower];
  if (known) return { ...known };

  // Smooth physics-grounded estimation for arbitrary valid hydrocarbons:
  // Longer chains -> higher boiling point, lower octane rating.
  // More branching -> lower boiling point (-7°C per branch), higher octane (+18 per branch).
  // Rings -> higher boiling point (+14°C), higher octane (+14).
  // Unsaturation -> slight BP shift, higher octane (+12 per double/triple bond).
  const baseBp = -165 + Math.pow(carbonCount, 0.85) * 44;
  const bp =
    baseBp -
    branchCount * 7.5 +
    (hasRing ? 14 : 0) -
    doubleBondCount * 4.5 +
    tripleBondCount * 8.0;

  const baseRon = 135 - carbonCount * 16;
  const ron = Math.max(
    10,
    Math.min(
      120,
      Math.round(baseRon + branchCount * 21 + (hasRing ? 16 : 0) + doubleBondCount * 11 + tripleBondCount * 9)
    )
  );

  return { bp: Math.round(bp * 10) / 10, ron };
}

function capitalizeName(s: string): string {
  // Capitalize first letter (skipping leading locants like "2-")
  const match = s.match(/[a-zA-Z]/);
  if (!match || match.index === undefined) return s;
  const i = match.index;
  return s.slice(0, i) + s[i].toUpperCase() + s.slice(i + 1);
}

export function analyzeMolecule(nodes: CarbonNode[], bonds: BondEdge[]): MoleculeAnalysis {
  if (nodes.length === 0) {
    return {
      valid: false,
      connected: false,
      empty: true,
      carbonCount: 0,
      hydrogenCount: 0,
      formula: '—',
      formulaPlain: '',
      iupacName: 'Place Carbon Nodes',
      commonName: null,
      displayName: 'EMPTY TRACK',
      family: 'Empty',
      boilingPointC: 0,
      octaneRating: 0,
      hasRing: false,
      maxBondOrder: 0,
      doubleBondCount: 0,
      tripleBondCount: 0,
      branchCount: 0,
      longestChain: 0,
      c13Count: 0,
      statusNote: 'Tap grid nodes to snap carbon atoms',
    };
  }

  const adj = buildAdj(nodes, bonds);
  const connected = isConnected(nodes, adj);

  let totalHydrogen = 0;
  let overbonded = false;
  let branchCount = 0;
  let c13Count = 0;

  for (const n of nodes) {
    if (n.isotope === 'C13') c13Count++;
    const edges = adj.get(n.id) ?? [];
    const orderSum = edges.reduce((acc, e) => acc + e.order, 0);
    if (orderSum > 4) overbonded = true;
    totalHydrogen += Math.max(0, 4 - orderSum);
    if (edges.length >= 3) branchCount += edges.length - 2;
  }

  let doubleBondCount = 0;
  let tripleBondCount = 0;
  let maxBondOrder = 0;
  for (const b of bonds) {
    if (b.order > maxBondOrder) maxBondOrder = b.order;
    if (b.order === 2) doubleBondCount++;
    if (b.order === 3) tripleBondCount++;
  }

  const cCount = nodes.length;
  const formulaPlain = `C${cCount === 1 ? '' : cCount}H${totalHydrogen}`;
  const formula = `C${cCount === 1 ? '' : toSubscript(cCount)}H${toSubscript(totalHydrogen)}`;

  if (!connected) {
    return {
      valid: false,
      connected: false,
      empty: false,
      carbonCount: cCount,
      hydrogenCount: totalHydrogen,
      formula,
      formulaPlain,
      iupacName: 'Disconnected Fragments',
      commonName: null,
      displayName: 'DISCONNECTED FRAGMENTS',
      family: 'Fragment',
      boilingPointC: 0,
      octaneRating: 0,
      hasRing: false,
      maxBondOrder,
      doubleBondCount,
      tripleBondCount,
      branchCount,
      longestChain: 0,
      c13Count,
      statusNote: 'Connect all carbons into a single backbone',
    };
  }

  const cycle = findPrimaryCycle(nodes, adj);
  let iupacLower = '';
  let longestChain = cCount;
  let family: MoleculeAnalysis['family'] = 'Alkane';

  if (cycle && cycle.length >= 3) {
    const res = nameCyclic(cycle, nodes, adj);
    iupacLower = res.name;
    family = res.family;
    longestChain = cycle.length;
  } else {
    const res = nameAcyclic(nodes, adj);
    iupacLower = res.name;
    longestChain = res.longestChain;
    family = res.family;
  }

  const commonName = COMMON_ALIASES[iupacLower] ?? null;
  const iupacTitle = capitalizeName(iupacLower);
  const displayName = commonName ? `${iupacTitle} (${commonName})` : iupacTitle;

  const { bp, ron } = computePhysicalProperties(
    iupacLower,
    cCount,
    branchCount,
    Boolean(cycle),
    doubleBondCount,
    tripleBondCount
  );

  return {
    valid: !overbonded && connected,
    connected: true,
    empty: false,
    carbonCount: cCount,
    hydrogenCount: totalHydrogen,
    formula,
    formulaPlain,
    iupacName: iupacTitle,
    commonName,
    displayName,
    family,
    boilingPointC: bp,
    octaneRating: ron,
    hasRing: Boolean(cycle),
    maxBondOrder,
    doubleBondCount,
    tripleBondCount,
    branchCount,
    longestChain,
    c13Count,
    statusNote: `Valid ${family} • All carbons have 4 bonds`,
  };
}

export function checkOrderMatch(analysis: MoleculeAnalysis, order: FuelOrder): boolean {
  if (!analysis.valid || analysis.empty || !analysis.connected) return false;

  if (order.targetNames && order.targetNames.length > 0) {
    const iupac = analysis.iupacName.toLowerCase();
    const common = analysis.commonName?.toLowerCase() ?? '';
    const matched = order.targetNames.some((t) => {
      const tl = t.toLowerCase();
      return iupac === tl || common === tl;
    });
    if (!matched) return false;
  }

  if (order.targetFormula && analysis.formulaPlain !== order.targetFormula) {
    return false;
  }

  if (order.minOctane !== undefined && analysis.octaneRating < order.minOctane) {
    return false;
  }
  if (order.maxOctane !== undefined && analysis.octaneRating > order.maxOctane) {
    return false;
  }
  if (order.minBoilingPointC !== undefined && analysis.boilingPointC < order.minBoilingPointC) {
    return false;
  }
  if (order.maxBoilingPointC !== undefined && analysis.boilingPointC > order.maxBoilingPointC) {
    return false;
  }
  if (order.requireRing && !analysis.hasRing) {
    return false;
  }
  if (order.minC13 !== undefined && analysis.c13Count < order.minC13) {
    return false;
  }

  return true;
}
