import { PuzzleSpec, RuntimeAtom, RuntimeBond, InspectionResult } from './types';

export const PUZZLES: PuzzleSpec[] = [
  {
    id: 'h2o',
    formula: 'H₂O',
    name: 'Water',
    charge: 0,
    totalValence: 8,
    minAbsFCSum: 0,
    hint: 'Oxygen needs 8 e⁻ (2 single bonds + 2 lone pairs). Hydrogen needs 2 e⁻.',
    atoms: [
      { id: 0, symbol: 'O', valence: 6, targetElectrons: 8, nx: 0, ny: -0.14, isCentral: true },
      { id: 1, symbol: 'H', valence: 1, targetElectrons: 2, nx: -0.52, ny: 0.28 },
      { id: 2, symbol: 'H', valence: 1, targetElectrons: 2, nx: 0.52, ny: 0.28 },
    ],
    bonds: [
      { id: 0, from: 0, to: 1 },
      { id: 1, from: 0, to: 2 },
    ],
  },
  {
    id: 'ch4',
    formula: 'CH₄',
    name: 'Methane',
    charge: 0,
    totalValence: 8,
    minAbsFCSum: 0,
    hint: 'Carbon forms 4 single bonds to complete its octet with zero formal charge.',
    atoms: [
      { id: 0, symbol: 'C', valence: 4, targetElectrons: 8, nx: 0, ny: 0, isCentral: true },
      { id: 1, symbol: 'H', valence: 1, targetElectrons: 2, nx: 0, ny: -0.58 },
      { id: 2, symbol: 'H', valence: 1, targetElectrons: 2, nx: 0.58, ny: 0 },
      { id: 3, symbol: 'H', valence: 1, targetElectrons: 2, nx: 0, ny: 0.58 },
      { id: 4, symbol: 'H', valence: 1, targetElectrons: 2, nx: -0.58, ny: 0 },
    ],
    bonds: [
      { id: 0, from: 0, to: 1 },
      { id: 1, from: 0, to: 2 },
      { id: 2, from: 0, to: 3 },
      { id: 3, from: 0, to: 4 },
    ],
  },
  {
    id: 'nh3',
    formula: 'NH₃',
    name: 'Ammonia',
    charge: 0,
    totalValence: 8,
    minAbsFCSum: 0,
    hint: 'Nitrogen uses 3 single bonds and 1 lone pair to reach 8 e⁻ and FC 0.',
    atoms: [
      { id: 0, symbol: 'N', valence: 5, targetElectrons: 8, nx: 0, ny: -0.1, isCentral: true },
      { id: 1, symbol: 'H', valence: 1, targetElectrons: 2, nx: -0.56, ny: 0.26 },
      { id: 2, symbol: 'H', valence: 1, targetElectrons: 2, nx: 0, ny: 0.56 },
      { id: 3, symbol: 'H', valence: 1, targetElectrons: 2, nx: 0.56, ny: 0.26 },
    ],
    bonds: [
      { id: 0, from: 0, to: 1 },
      { id: 1, from: 0, to: 2 },
      { id: 2, from: 0, to: 3 },
    ],
  },
  {
    id: 'co2',
    formula: 'CO₂',
    name: 'Carbon Dioxide',
    charge: 0,
    totalValence: 16,
    minAbsFCSum: 0,
    hint: 'Use symmetric double bonds (O=C=O) to minimize all formal charges to 0.',
    atoms: [
      { id: 0, symbol: 'O', valence: 6, targetElectrons: 8, nx: -0.66, ny: 0 },
      { id: 1, symbol: 'C', valence: 4, targetElectrons: 8, nx: 0, ny: 0, isCentral: true },
      { id: 2, symbol: 'O', valence: 6, targetElectrons: 8, nx: 0.66, ny: 0 },
    ],
    bonds: [
      { id: 0, from: 0, to: 1 },
      { id: 1, from: 1, to: 2 },
    ],
  },
  {
    id: 'n2',
    formula: 'N₂',
    name: 'Nitrogen Gas',
    charge: 0,
    totalValence: 10,
    minAbsFCSum: 0,
    hint: 'Two nitrogens share a triple bond plus 1 lone pair each.',
    atoms: [
      { id: 0, symbol: 'N', valence: 5, targetElectrons: 8, nx: -0.42, ny: 0, isCentral: true },
      { id: 1, symbol: 'N', valence: 5, targetElectrons: 8, nx: 0.42, ny: 0 },
    ],
    bonds: [
      { id: 0, from: 0, to: 1 },
    ],
  },
  {
    id: 'hcn',
    formula: 'HCN',
    name: 'Hydrogen Cyanide',
    charge: 0,
    totalValence: 10,
    minAbsFCSum: 0,
    hint: 'Single bond H–C, triple bond C≡N, and 1 lone pair on Nitrogen.',
    atoms: [
      { id: 0, symbol: 'H', valence: 1, targetElectrons: 2, nx: -0.68, ny: 0 },
      { id: 1, symbol: 'C', valence: 4, targetElectrons: 8, nx: -0.06, ny: 0, isCentral: true },
      { id: 2, symbol: 'N', valence: 5, targetElectrons: 8, nx: 0.62, ny: 0 },
    ],
    bonds: [
      { id: 0, from: 0, to: 1 },
      { id: 1, from: 1, to: 2 },
    ],
  },
  {
    id: 'ch2o',
    formula: 'CH₂O',
    name: 'Formaldehyde',
    charge: 0,
    totalValence: 12,
    minAbsFCSum: 0,
    hint: 'Double bond C=O with 2 lone pairs on O, plus two C–H single bonds.',
    atoms: [
      { id: 0, symbol: 'C', valence: 4, targetElectrons: 8, nx: 0, ny: 0.08, isCentral: true },
      { id: 1, symbol: 'O', valence: 6, targetElectrons: 8, nx: 0, ny: -0.54 },
      { id: 2, symbol: 'H', valence: 1, targetElectrons: 2, nx: -0.54, ny: 0.44 },
      { id: 3, symbol: 'H', valence: 1, targetElectrons: 2, nx: 0.54, ny: 0.44 },
    ],
    bonds: [
      { id: 0, from: 0, to: 1 },
      { id: 1, from: 0, to: 2 },
      { id: 2, from: 0, to: 3 },
    ],
  },
  {
    id: 'o3',
    formula: 'O₃',
    name: 'Ozone',
    charge: 0,
    totalValence: 18,
    minAbsFCSum: 2,
    hint: 'Resonance: one O=O double bond, one O–O single bond, 1 lone pair on central O.',
    atoms: [
      { id: 0, symbol: 'O', valence: 6, targetElectrons: 8, nx: 0, ny: -0.22, isCentral: true },
      { id: 1, symbol: 'O', valence: 6, targetElectrons: 8, nx: -0.58, ny: 0.28 },
      { id: 2, symbol: 'O', valence: 6, targetElectrons: 8, nx: 0.58, ny: 0.28 },
    ],
    bonds: [
      { id: 0, from: 0, to: 1 },
      { id: 1, from: 0, to: 2 },
    ],
  },
  {
    id: 'no3',
    formula: 'NO₃⁻',
    name: 'Nitrate Ion',
    charge: -1,
    totalValence: 24,
    minAbsFCSum: 3,
    hint: 'Polyatomic ion (1−): one N=O double bond and two N–O single bonds.',
    atoms: [
      { id: 0, symbol: 'N', valence: 5, targetElectrons: 8, nx: 0, ny: 0.06, isCentral: true },
      { id: 1, symbol: 'O', valence: 6, targetElectrons: 8, nx: 0, ny: -0.56 },
      { id: 2, symbol: 'O', valence: 6, targetElectrons: 8, nx: -0.56, ny: 0.38 },
      { id: 3, symbol: 'O', valence: 6, targetElectrons: 8, nx: 0.56, ny: 0.38 },
    ],
    bonds: [
      { id: 0, from: 0, to: 1 },
      { id: 1, from: 0, to: 2 },
      { id: 2, from: 0, to: 3 },
    ],
  },
  {
    id: 'co3',
    formula: 'CO₃²⁻',
    name: 'Carbonate Ion',
    charge: -2,
    totalValence: 24,
    minAbsFCSum: 2,
    hint: 'Polyatomic ion (2−): one C=O double bond (FC 0) and two C–O⁻ single bonds.',
    atoms: [
      { id: 0, symbol: 'C', valence: 4, targetElectrons: 8, nx: 0, ny: 0.06, isCentral: true },
      { id: 1, symbol: 'O', valence: 6, targetElectrons: 8, nx: 0, ny: -0.56 },
      { id: 2, symbol: 'O', valence: 6, targetElectrons: 8, nx: -0.56, ny: 0.38 },
      { id: 3, symbol: 'O', valence: 6, targetElectrons: 8, nx: 0.56, ny: 0.38 },
    ],
    bonds: [
      { id: 0, from: 0, to: 1 },
      { id: 1, from: 0, to: 2 },
      { id: 2, from: 0, to: 3 },
    ],
  },
];

export function computeUsedElectrons(atoms: RuntimeAtom[], bonds: RuntimeBond[]): number {
  let total = 0;
  for (const b of bonds) {
    total += b.order * 2;
  }
  for (const a of atoms) {
    total += a.lonePairs * 2;
  }
  return total;
}

export function recalcChemistry(atoms: RuntimeAtom[], bonds: RuntimeBond[]): void {
  for (const atom of atoms) {
    let bondOrderSum = 0;
    for (const bond of bonds) {
      if (bond.spec.from === atom.spec.id || bond.spec.to === atom.spec.id) {
        bondOrderSum += bond.order;
      }
    }
    const nonBonding = atom.lonePairs * 2;
    atom.electrons = nonBonding + bondOrderSum * 2;
    atom.formalCharge = atom.spec.valence - nonBonding - bondOrderSum;
    if (atom.electrons < atom.spec.targetElectrons) {
      atom.octetState = 'incomplete';
    } else if (atom.electrons === atom.spec.targetElectrons) {
      atom.octetState = 'satisfied';
    } else {
      atom.octetState = 'overfilled';
    }
  }
}

export function inspectStructure(
  puzzle: PuzzleSpec,
  atoms: RuntimeAtom[],
  bonds: RuntimeBond[],
): InspectionResult {
  recalcChemistry(atoms, bonds);

  const used = computeUsedElectrons(atoms, bonds);
  const remaining = puzzle.totalValence - used;

  // 1. Check broken bonds (unlinked skeletal pairs)
  const unlinkedBonds = bonds.filter((b) => b.order === 0);
  if (unlinkedBonds.length > 0) {
    const unstableAtoms = new Set<number>();
    for (const b of unlinkedBonds) {
      unstableAtoms.add(b.spec.from);
      unstableAtoms.add(b.spec.to);
    }
    return {
      valid: false,
      reason: 'BROKEN CIRCUIT: Bond all adjacent atoms',
      unstableAtomIds: [...unstableAtoms],
      unstableBondIds: unlinkedBonds.map((b) => b.spec.id),
    };
  }

  // 2. Check electron budget allocation
  if (remaining > 0) {
    const incomplete = atoms.filter((a) => a.octetState !== 'satisfied').map((a) => a.spec.id);
    return {
      valid: false,
      reason: `STRAY BUDGET: ${remaining} valence e⁻ left unplaced`,
      unstableAtomIds: incomplete.length > 0 ? incomplete : atoms.map((a) => a.spec.id),
      unstableBondIds: [],
    };
  }
  if (remaining < 0) {
    return {
      valid: false,
      reason: `OVERLOAD: ${-remaining} excess e⁻ over budget`,
      unstableAtomIds: atoms.map((a) => a.spec.id),
      unstableBondIds: [],
    };
  }

  // 3. Check duet/octet on every atom
  const badOctetAtoms = atoms.filter((a) => a.octetState !== 'satisfied');
  if (badOctetAtoms.length > 0) {
    const first = badOctetAtoms[0];
    const kind = first.spec.symbol === 'H' ? 'duet' : 'octet';
    const verb = first.octetState === 'overfilled' ? 'Overfilled' : 'Incomplete';
    return {
      valid: false,
      reason: `${verb.toUpperCase()} ${kind.toUpperCase()} on ${first.spec.symbol} (${first.electrons}/${first.spec.targetElectrons} e⁻)`,
      unstableAtomIds: badOctetAtoms.map((a) => a.spec.id),
      unstableBondIds: [],
    };
  }

  // 4. Check formal charge minimization
  const absFCSum = atoms.reduce((sum, a) => sum + Math.abs(a.formalCharge), 0);
  if (absFCSum > puzzle.minAbsFCSum) {
    const nonZero = atoms.filter((a) => a.formalCharge !== 0).map((a) => a.spec.id);
    return {
      valid: false,
      reason: `HIGH FORMAL CHARGE: Reduce |FC| to ${puzzle.minAbsFCSum} (now ${absFCSum})`,
      unstableAtomIds: nonZero,
      unstableBondIds: [],
    };
  }

  return {
    valid: true,
    reason: `${puzzle.formula} STABILIZED — Octets & formal charge optimal!`,
    unstableAtomIds: [],
    unstableBondIds: [],
  };
}
