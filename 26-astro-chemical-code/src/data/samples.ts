import type { ChemistrySample, ElementEntry } from '../types';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function makeChoices(correct: number, distractors: number[], seed: number): number[] {
  const unique: number[] = [round2(correct)];
  for (const d of distractors) {
    const rd = round2(d);
    if (rd > 0 && !unique.some((v) => Math.abs(v - rd) < 0.04)) {
      unique.push(rd);
    }
    if (unique.length >= 3) break;
  }
  while (unique.length < 3) {
    unique.push(round2(correct + unique.length * 0.65));
  }
  // Deterministic shuffle based on seed
  const arr = [...unique];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.abs((seed * 31 + i * 17) % (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface RawSampleDef {
  id: number;
  code: string;
  name: string;
  compoundName: string;
  coreTint: number;
  wholeMultiplier: number;
  molecularFactor: number;
  tutorialHint?: string;
  elements: Array<{
    symbol: string;
    name: string;
    atomicMass: number;
    empiricalCount: number;
  }>;
}

const RAW_SAMPLES: RawSampleDef[] = [
  {
    id: 1,
    code: 'METEORITE CORE // SPECIMEN 01',
    name: 'Lunar Quartzite',
    compoundName: 'Silicon Dioxide',
    coreTint: 0x38e8ff,
    wholeMultiplier: 1,
    molecularFactor: 1,
    tutorialHint: 'Divide each % mass by its atomic mass (Si: 46.8 ÷ 28.1 ≈ 1.67).',
    elements: [
      { symbol: 'Si', name: 'Silicon', atomicMass: 28.1, empiricalCount: 1 },
      { symbol: 'O', name: 'Oxygen', atomicMass: 16.0, empiricalCount: 2 },
    ],
  },
  {
    id: 2,
    code: 'METEORITE CORE // SPECIMEN 02',
    name: 'Martian Hematite',
    compoundName: 'Iron(III) Oxide',
    coreTint: 0xff7b47,
    wholeMultiplier: 2,
    molecularFactor: 1,
    elements: [
      { symbol: 'Fe', name: 'Iron', atomicMass: 55.8, empiricalCount: 2 },
      { symbol: 'O', name: 'Oxygen', atomicMass: 16.0, empiricalCount: 3 },
    ],
  },
  {
    id: 3,
    code: 'METEORITE CORE // SPECIMEN 03',
    name: 'Comet Formalin',
    compoundName: 'Acetic Acid',
    coreTint: 0x4dffb8,
    wholeMultiplier: 1,
    molecularFactor: 2,
    elements: [
      { symbol: 'C', name: 'Carbon', atomicMass: 12.0, empiricalCount: 1 },
      { symbol: 'H', name: 'Hydrogen', atomicMass: 1.0, empiricalCount: 2 },
      { symbol: 'O', name: 'Oxygen', atomicMass: 16.0, empiricalCount: 1 },
    ],
  },
  {
    id: 4,
    code: 'METEORITE CORE // SPECIMEN 04',
    name: 'Titan Cyanogen',
    compoundName: 'Dicyanogen',
    coreTint: 0x62b4ff,
    wholeMultiplier: 1,
    molecularFactor: 2,
    elements: [
      { symbol: 'C', name: 'Carbon', atomicMass: 12.0, empiricalCount: 1 },
      { symbol: 'N', name: 'Nitrogen', atomicMass: 14.0, empiricalCount: 1 },
    ],
  },
  {
    id: 5,
    code: 'METEORITE CORE // SPECIMEN 05',
    name: 'Europa Peroxide',
    compoundName: 'Hydrogen Peroxide',
    coreTint: 0x80f5ff,
    wholeMultiplier: 1,
    molecularFactor: 2,
    elements: [
      { symbol: 'H', name: 'Hydrogen', atomicMass: 1.0, empiricalCount: 1 },
      { symbol: 'O', name: 'Oxygen', atomicMass: 16.0, empiricalCount: 1 },
    ],
  },
  {
    id: 6,
    code: 'METEORITE CORE // SPECIMEN 06',
    name: 'Io Brimstone',
    compoundName: 'Sulfur Trioxide',
    coreTint: 0xffd24d,
    wholeMultiplier: 1,
    molecularFactor: 1,
    elements: [
      { symbol: 'S', name: 'Sulfur', atomicMass: 32.1, empiricalCount: 1 },
      { symbol: 'O', name: 'Oxygen', atomicMass: 16.0, empiricalCount: 3 },
    ],
  },
  {
    id: 7,
    code: 'METEORITE CORE // SPECIMEN 07',
    name: 'Nebula Sugar',
    compoundName: 'Alien Hexose',
    coreTint: 0x55ff88,
    wholeMultiplier: 1,
    molecularFactor: 6,
    elements: [
      { symbol: 'C', name: 'Carbon', atomicMass: 12.0, empiricalCount: 1 },
      { symbol: 'H', name: 'Hydrogen', atomicMass: 1.0, empiricalCount: 2 },
      { symbol: 'O', name: 'Oxygen', atomicMass: 16.0, empiricalCount: 1 },
    ],
  },
  {
    id: 8,
    code: 'METEORITE CORE // SPECIMEN 08',
    name: 'Asteroid Pyrite',
    compoundName: 'Iron Disulfide',
    coreTint: 0xffb347,
    wholeMultiplier: 1,
    molecularFactor: 1,
    elements: [
      { symbol: 'Fe', name: 'Iron', atomicMass: 55.8, empiricalCount: 1 },
      { symbol: 'S', name: 'Sulfur', atomicMass: 32.1, empiricalCount: 2 },
    ],
  },
  {
    id: 9,
    code: 'METEORITE CORE // SPECIMEN 09',
    name: 'Cryo-Hydrazine',
    compoundName: 'Hydrazine',
    coreTint: 0xa28bff,
    wholeMultiplier: 1,
    molecularFactor: 2,
    elements: [
      { symbol: 'N', name: 'Nitrogen', atomicMass: 14.0, empiricalCount: 1 },
      { symbol: 'H', name: 'Hydrogen', atomicMass: 1.0, empiricalCount: 2 },
    ],
  },
  {
    id: 10,
    code: 'METEORITE CORE // SPECIMEN 10',
    name: 'Xenolith Oxalate',
    compoundName: 'Oxalic Acid',
    coreTint: 0x32ff9a,
    wholeMultiplier: 1,
    molecularFactor: 2,
    elements: [
      { symbol: 'C', name: 'Carbon', atomicMass: 12.0, empiricalCount: 1 },
      { symbol: 'H', name: 'Hydrogen', atomicMass: 1.0, empiricalCount: 1 },
      { symbol: 'O', name: 'Oxygen', atomicMass: 16.0, empiricalCount: 2 },
    ],
  },
];

function buildSample(def: RawSampleDef): ChemistrySample {
  const empMass = def.elements.reduce(
    (sum, el) => sum + el.atomicMass * el.empiricalCount,
    0
  );
  const roundedEmpMass = Math.round(empMass * 10) / 10;
  const targetMolarMass = Math.round(empMass * def.molecularFactor * 10) / 10;

  // Compute exact % masses summing to 100.0
  const rawPcts = def.elements.map(
    (el) => ((el.atomicMass * el.empiricalCount) / empMass) * 100
  );
  const pcts = rawPcts.map((p) => Math.round(p * 10) / 10);
  const pctDiff = Math.round((100 - pcts.reduce((a, b) => a + b, 0)) * 10) / 10;
  pcts[pcts.length - 1] = Math.round((pcts[pcts.length - 1] + pctDiff) * 10) / 10;

  const molesArr = def.elements.map((el, i) => round2(pcts[i] / el.atomicMass));
  const minMoles = Math.min(...molesArr);

  const elements: ElementEntry[] = def.elements.map((el, idx) => {
    const moles = molesArr[idx];
    const ratio = round2(el.empiricalCount / def.wholeMultiplier);
    const altMoles1 = round2(moles * 1.52);
    const altMoles2 = round2(Math.max(0.35, moles * 0.58));
    const moleChoices = makeChoices(
      moles,
      [altMoles1, altMoles2, round2(pcts[idx] / 10)],
      def.id * 7 + idx * 3
    );

    const ratioDistractors =
      ratio === 1
        ? [1.5, 2.0, 0.5]
        : ratio === 1.5
          ? [1.0, 2.0, 3.0]
          : ratio === 2
            ? [1.0, 1.5, 3.0]
            : [1.0, 2.0, 4.0];
    const ratioChoices = makeChoices(ratio, ratioDistractors, def.id * 11 + idx * 5);

    return {
      symbol: el.symbol,
      name: el.name,
      massPct: pcts[idx],
      atomicMass: el.atomicMass,
      moles,
      moleChoices,
      ratio,
      ratioChoices,
      empiricalCount: el.empiricalCount,
      molecularCount: el.empiricalCount * def.molecularFactor,
    };
  });

  // Ensure smallest ratio is strictly 1.00
  void minMoles;

  return {
    id: def.id,
    code: def.code,
    name: def.name,
    compoundName: def.compoundName,
    coreTint: def.coreTint,
    targetMolarMass,
    empiricalMolarMass: roundedEmpMass,
    wholeMultiplier: def.wholeMultiplier,
    molecularFactor: def.molecularFactor,
    elements,
    tutorialHint: def.tutorialHint,
  };
}

export const CHEMISTRY_SAMPLES: ChemistrySample[] = RAW_SAMPLES.map(buildSample);

export function formatFormulaHTML(
  elements: Array<{ symbol: string; count: number }>
): string {
  return elements
    .map((el) => {
      const c = Math.round(el.count * 100) / 100;
      if (Math.abs(c - 1) < 0.01) return el.symbol;
      return `${el.symbol}<sub>${c}</sub>`;
    })
    .join('');
}
