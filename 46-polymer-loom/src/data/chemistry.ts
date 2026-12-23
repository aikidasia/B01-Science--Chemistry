import type {
  CatalystSpec,
  ContractSpec,
  CrossLinkType,
  LoomBlueprint,
  MonomerSpec,
  MonomerType,
} from '../types';

export const LOOM_COLS = 9;
export const LOOM_ROWS = 5;

export const MONOMERS: Record<MonomerType, MonomerSpec> = {
  flex: {
    id: 'flex',
    name: 'Flex-Ene',
    shortTag: 'High Stretch',
    chemistryLabel: 'Linear Thermoplastic',
    unlockStars: 0,
    spriteKey: 'bead_flex',
    iconPath: 'assets/sprites/bead_flex.png',
    colorHex: 0x38e4ff,
    cssColor: '#38e4ff',
    stiffness: 0.28,
    maxStretch: 2.85,
    tensileStrength: 16,
    restitution: 0.48,
    brittle: false,
    isNatural: false,
  },
  elasto: {
    id: 'elasto',
    name: 'Elasto-Mer',
    shortTag: 'Bouncy',
    chemistryLabel: 'Coiled Elastomer',
    unlockStars: 0,
    spriteKey: 'bead_elasto',
    iconPath: 'assets/sprites/bead_elasto.png',
    colorHex: 0xff704d,
    cssColor: '#ff704d',
    stiffness: 0.44,
    maxStretch: 2.35,
    tensileStrength: 24,
    restitution: 0.94,
    brittle: false,
    isNatural: false,
  },
  aramid: {
    id: 'aramid',
    name: 'Aramid-Link',
    shortTag: 'High Tensile',
    chemistryLabel: 'Crystalline Aligned Fiber',
    unlockStars: 0,
    spriteKey: 'bead_aramid',
    iconPath: 'assets/sprites/bead_aramid.png',
    colorHex: 0xffc13b,
    cssColor: '#ffc13b',
    stiffness: 0.84,
    maxStretch: 1.48,
    tensileStrength: 50,
    restitution: 0.55,
    brittle: false,
    isNatural: false,
  },
  thermo: {
    id: 'thermo',
    name: 'Thermo-Resin',
    shortTag: 'Rigid Armor',
    chemistryLabel: 'Rigid Thermoset Network',
    unlockStars: 3,
    spriteKey: 'bead_thermo',
    iconPath: 'assets/sprites/bead_thermo.png',
    colorHex: 0xd95bff,
    cssColor: '#d95bff',
    stiffness: 0.95,
    maxStretch: 1.24,
    tensileStrength: 66,
    restitution: 0.35,
    brittle: true,
    isNatural: false,
  },
  bio: {
    id: 'bio',
    name: 'Bio-Cellulose',
    shortTag: 'Natural Eco',
    chemistryLabel: 'Natural Biopolymer',
    unlockStars: 6,
    spriteKey: 'bead_bio',
    iconPath: 'assets/sprites/bead_bio.png',
    colorHex: 0x38e59b,
    cssColor: '#38e59b',
    stiffness: 0.68,
    maxStretch: 1.72,
    tensileStrength: 44,
    restitution: 0.68,
    brittle: false,
    isNatural: true,
  },
};

export const MONOMER_ORDER: MonomerType[] = ['flex', 'elasto', 'aramid', 'thermo', 'bio'];

export const CATALYSTS: Record<CrossLinkType, CatalystSpec> = {
  flexible: {
    id: 'flexible',
    name: 'Flex Bridge',
    shortTag: 'Elastic Link',
    unlockStars: 0,
    colorHex: 0x61f2ff,
    cssColor: '#61f2ff',
    stiffnessMul: 0.72,
    stretchMul: 1.25,
    strengthBonus: 8,
  },
  covalent: {
    id: 'covalent',
    name: 'Covalent Lock',
    shortTag: 'Tear Resist',
    unlockStars: 0,
    colorHex: 0xffd15c,
    cssColor: '#ffd15c',
    stiffnessMul: 1.15,
    stretchMul: 0.92,
    strengthBonus: 18,
  },
  lattice: {
    id: 'lattice',
    name: 'Thermo Lattice',
    shortTag: 'Ultra Rigid',
    unlockStars: 4,
    colorHex: 0xe67aff,
    cssColor: '#e67aff',
    stiffnessMul: 1.38,
    stretchMul: 0.82,
    strengthBonus: 30,
  },
};

export const CATALYST_ORDER: CrossLinkType[] = ['flexible', 'covalent', 'lattice'];

export const CONTRACTS: ContractSpec[] = [
  {
    id: 'cling_film',
    index: 1,
    name: 'Flexible Cling Film',
    mode: 'pull',
    summary: 'Weave loose linear chains that stretch smoothly without snapping.',
    hint: 'Use Flex-Ene in straight horizontal chains with few or no cross-links.',
    targets: {
      minStressN: 42,
      minStretchPct: 55,
      minIntegrityPct: 75,
    },
    pullTargetN: 50,
    pullMaxDistRatio: 0.68,
    impactCount: 0,
    impactMass: 1,
    impactSpeed: 0,
    tearNotch: false,
    parBeadCount: 27,
  },
  {
    id: 'shock_absorber',
    index: 2,
    name: 'Bouncy Shock-Absorber',
    mode: 'impact',
    summary: 'Catch and rebound 3 falling tungsten impactors cleanly.',
    hint: 'Weave Elasto-Mer chains with Flex Bridge cross-links to distribute bounce.',
    targets: {
      requiredImpacts: 3,
      minIntegrityPct: 65,
    },
    pullTargetN: 0,
    pullMaxDistRatio: 0,
    impactCount: 3,
    impactMass: 1.0,
    impactSpeed: 390,
    tearNotch: false,
    parBeadCount: 32,
  },
  {
    id: 'tear_sail',
    index: 3,
    name: 'Tear-Resistant Sail',
    mode: 'tear',
    summary: 'Survive a 110 N pull even with a center laser notch trying to rip the sheet.',
    hint: 'Align Aramid-Link chains and reinforce around the center with Covalent cross-links.',
    targets: {
      minStressN: 110,
      minIntegrityPct: 70,
    },
    pullTargetN: 120,
    pullMaxDistRatio: 0.34,
    impactCount: 0,
    impactMass: 1,
    impactSpeed: 0,
    tearNotch: true,
    parBeadCount: 36,
  },
  {
    id: 'composite_cushion',
    index: 4,
    name: 'Composite Impact Shield',
    mode: 'impact',
    summary: 'Absorb 4 heavy impactor drops without tearing through.',
    hint: 'Combine bouncy Elasto-Mer on the top layer with strong Aramid-Link support below.',
    targets: {
      requiredImpacts: 4,
      minIntegrityPct: 72,
    },
    pullTargetN: 0,
    pullMaxDistRatio: 0,
    impactCount: 4,
    impactMass: 1.45,
    impactSpeed: 455,
    tearNotch: false,
    parBeadCount: 40,
  },
  {
    id: 'thermo_armor',
    index: 5,
    name: 'Rigid Thermo-Armor',
    mode: 'pull',
    summary: 'Withstand 175 N extreme tension with minimal stretch (<= 30%).',
    hint: 'Heavy cross-linking with Thermo-Resin or Aramid-Link forms a rigid armor lattice.',
    targets: {
      minStressN: 175,
      maxStretchPct: 30,
      minIntegrityPct: 80,
    },
    pullTargetN: 190,
    pullMaxDistRatio: 0.24,
    impactCount: 0,
    impactMass: 1,
    impactSpeed: 0,
    tearNotch: false,
    parBeadCount: 42,
  },
  {
    id: 'eco_membrane',
    index: 6,
    name: 'Eco-Composite Membrane',
    mode: 'tear',
    summary: 'Survive a 155 N notched tear pull using at least 40% natural Bio-Cellulose.',
    hint: 'Weave Bio-Cellulose chains backed by covalent or lattice cross-links.',
    targets: {
      minStressN: 155,
      minIntegrityPct: 78,
      minBioRatio: 0.4,
    },
    pullTargetN: 168,
    pullMaxDistRatio: 0.32,
    impactCount: 0,
    impactMass: 1,
    impactSpeed: 0,
    tearNotch: true,
    parBeadCount: 42,
  },
  {
    id: 'sandbox',
    index: 7,
    name: 'Free Sandbox Lab',
    mode: 'pull',
    summary: 'Experiment freely with any monomer, cross-link catalyst, and stress test.',
    hint: 'Switch between Pull, Tear, and Impact tests in the bottom dock.',
    targets: {
      minIntegrityPct: 1,
    },
    pullTargetN: 220,
    pullMaxDistRatio: 0.65,
    impactCount: 5,
    impactMass: 1.25,
    impactSpeed: 430,
    tearNotch: false,
    parBeadCount: 45,
    isSandbox: true,
  },
];

export function nodeId(col: number, row: number): string {
  return `${col},${row}`;
}

export function buildPresetBlueprint(preset: 'film' | 'rubber' | 'armor' | 'clear'): LoomBlueprint {
  if (preset === 'clear') {
    return { nodes: [], bonds: [] };
  }

  const nodes: LoomBlueprint['nodes'] = [];
  const bonds: LoomBlueprint['bonds'] = [];

  if (preset === 'film') {
    // 3 loose linear Flex-Ene chains (rows 1, 2, 3) with minimal cross-linking
    const rows = [1, 2, 3];
    for (const r of rows) {
      for (let c = 0; c < LOOM_COLS; c++) {
        nodes.push({ id: nodeId(c, r), col: c, row: r, type: 'flex' });
        if (c > 0) {
          bonds.push({ a: nodeId(c - 1, r), b: nodeId(c, r), isCrossLink: false });
        }
      }
    }
    return { nodes, bonds };
  }

  if (preset === 'rubber') {
    // 4 Elasto-Mer chains (rows 1..4) with alternating flexible cross-links
    const rows = [1, 2, 3, 4];
    for (const r of rows) {
      for (let c = 0; c < LOOM_COLS; c++) {
        nodes.push({ id: nodeId(c, r), col: c, row: r, type: 'elasto' });
        if (c > 0) {
          bonds.push({ a: nodeId(c - 1, r), b: nodeId(c, r), isCrossLink: false });
        }
      }
    }
    for (let r = 1; r < 4; r++) {
      for (let c = 1; c < LOOM_COLS - 1; c += 2) {
        bonds.push({
          a: nodeId(c, r),
          b: nodeId(c, r + 1),
          isCrossLink: true,
          catalyst: 'flexible',
        });
      }
    }
    return { nodes, bonds };
  }

  // 'armor': 5 aligned Aramid-Link chains with dense covalent diagonal + vertical cross-links
  for (let r = 0; r < LOOM_ROWS; r++) {
    for (let c = 0; c < LOOM_COLS; c++) {
      nodes.push({ id: nodeId(c, r), col: c, row: r, type: 'aramid' });
      if (c > 0) {
        bonds.push({ a: nodeId(c - 1, r), b: nodeId(c, r), isCrossLink: false });
      }
    }
  }
  for (let r = 0; r < LOOM_ROWS - 1; r++) {
    for (let c = 1; c < LOOM_COLS - 1; c++) {
      bonds.push({
        a: nodeId(c, r),
        b: nodeId(c, r + 1),
        isCrossLink: true,
        catalyst: 'covalent',
      });
      if (c % 2 === 1 && c + 1 < LOOM_COLS - 1) {
        bonds.push({
          a: nodeId(c, r),
          b: nodeId(c + 1, r + 1),
          isCrossLink: true,
          catalyst: 'covalent',
        });
      }
    }
  }
  return { nodes, bonds };
}
