import {
  BeakerState,
  FunctionalGroupDef,
  FunctionalGroupId,
  RecipeDef,
  SkeletonDef,
  SkeletonId,
} from './types';

export const FUNCTIONAL_GROUPS: Record<FunctionalGroupId, FunctionalGroupDef> = {
  OH: {
    id: 'OH',
    formula: '-OH',
    name: 'Alcohol (Hydroxyl)',
    shortName: 'Alcohol',
    spriteKey: 'vial_oh',
    colorHex: 0x6ec3e8,
    cssColor: '#4fa8d1',
    polarityDelta: 34,
    aromaNote: 'Fresh & Botanical',
    solubilityNote: 'H-bonding, water-soluble',
  },
  COOH: {
    id: 'COOH',
    formula: '-COOH',
    name: 'Carboxylic Acid',
    shortName: 'Acid',
    spriteKey: 'vial_cooh',
    colorHex: 0xe8835a,
    cssColor: '#d96b43',
    polarityDelta: 46,
    aromaNote: 'Sharp & Tangy',
    solubilityNote: 'Strong H-bonding, highly water-soluble',
  },
  COO: {
    id: 'COO',
    formula: '-COO-',
    name: 'Ester',
    shortName: 'Ester',
    spriteKey: 'vial_coo',
    colorHex: 0xf2c249,
    cssColor: '#d49a1e',
    polarityDelta: 22,
    aromaNote: 'Sweet & Fruity',
    solubilityNote: 'Moderate polarity, oil-soluble',
  },
  CHO: {
    id: 'CHO',
    formula: '-CHO',
    name: 'Aldehyde',
    shortName: 'Aldehyde',
    spriteKey: 'vial_cho',
    colorHex: 0xf2b58d,
    cssColor: '#c97e4f',
    polarityDelta: 26,
    aromaNote: 'Warm & Spiced',
    solubilityNote: 'Polar carbonyl, partly soluble',
  },
  NH2: {
    id: 'NH2',
    formula: '-NH2',
    name: 'Amine',
    shortName: 'Amine',
    spriteKey: 'vial_nh2',
    colorHex: 0xb992e8,
    cssColor: '#8d62c4',
    polarityDelta: 30,
    aromaNote: 'Lush Floral',
    solubilityNote: 'Basic H-bonding, water-soluble',
  },
};

export const GROUP_ORDER: FunctionalGroupId[] = ['OH', 'COOH', 'COO', 'CHO', 'NH2'];

export const SKELETONS: Record<SkeletonId, SkeletonDef> = {
  isoamyl: {
    id: 'isoamyl',
    name: 'Isoamyl Chain',
    shortLabel: 'Isoamyl',
    formula: 'C5H11-',
    basePolarity: 12,
    nodes: [
      { x: -0.58, y: -0.22 },
      { x: -0.34, y: 0.08 },
      { x: -0.52, y: 0.36 },
      { x: -0.04, y: -0.06 },
      { x: 0.22, y: 0.14 },
    ],
    bonds: [
      { from: 0, to: 1 },
      { from: 2, to: 1 },
      { from: 1, to: 3 },
      { from: 3, to: 4 },
    ],
    sites: [
      { x: 0.46, y: -0.34, label: 'Site A' },
      { x: 0.46, y: 0.34, label: 'Site B' },
    ],
  },
  salicyl: {
    id: 'salicyl',
    name: 'Salicyl Ring',
    shortLabel: 'Salicyl',
    formula: 'C6H4-',
    basePolarity: 18,
    nodes: [
      { x: -0.34, y: -0.22 },
      { x: -0.08, y: -0.36 },
      { x: 0.18, y: -0.20 },
      { x: 0.18, y: 0.14 },
      { x: -0.08, y: 0.30 },
      { x: -0.34, y: 0.14 },
    ],
    bonds: [
      { from: 0, to: 1, double: true },
      { from: 1, to: 2 },
      { from: 2, to: 3, double: true },
      { from: 3, to: 4 },
      { from: 4, to: 5, double: true },
      { from: 5, to: 0 },
    ],
    sites: [
      { x: 0.46, y: -0.34, label: 'Ortho 1' },
      { x: 0.46, y: 0.34, label: 'Ortho 2' },
    ],
  },
  vanillyl: {
    id: 'vanillyl',
    name: 'Vanillyl Ring',
    shortLabel: 'Vanillyl',
    formula: 'C7H7O-',
    basePolarity: 24,
    nodes: [
      { x: -0.34, y: -0.20 },
      { x: -0.08, y: -0.34 },
      { x: 0.18, y: -0.18 },
      { x: 0.18, y: 0.14 },
      { x: -0.08, y: 0.30 },
      { x: -0.34, y: 0.14 },
      { x: -0.56, y: 0.28, label: 'OCH3' },
    ],
    bonds: [
      { from: 0, to: 1, double: true },
      { from: 1, to: 2 },
      { from: 2, to: 3, double: true },
      { from: 3, to: 4 },
      { from: 4, to: 5, double: true },
      { from: 5, to: 0 },
      { from: 5, to: 6 },
    ],
    sites: [
      { x: 0.46, y: -0.34, label: 'Para' },
      { x: 0.46, y: 0.34, label: 'Meta' },
    ],
  },
  cinnamyl: {
    id: 'cinnamyl',
    name: 'Cinnamyl Chain',
    shortLabel: 'Cinnamyl',
    formula: 'C6H5-C2H2-',
    basePolarity: 16,
    nodes: [
      { x: -0.58, y: -0.14 },
      { x: -0.40, y: -0.28 },
      { x: -0.20, y: -0.14 },
      { x: -0.20, y: 0.12 },
      { x: -0.40, y: 0.26 },
      { x: -0.58, y: 0.12 },
      { x: 0.04, y: -0.04 },
      { x: 0.24, y: 0.14 },
    ],
    bonds: [
      { from: 0, to: 1, double: true },
      { from: 1, to: 2 },
      { from: 2, to: 3, double: true },
      { from: 3, to: 4 },
      { from: 4, to: 5, double: true },
      { from: 5, to: 0 },
      { from: 2, to: 6 },
      { from: 6, to: 7, double: true },
    ],
    sites: [
      { x: 0.46, y: -0.34, label: 'End C' },
      { x: 0.46, y: 0.34, label: 'Allylic' },
    ],
  },
  octyl: {
    id: 'octyl',
    name: 'Octyl Citrus',
    shortLabel: 'Octyl',
    formula: 'C8H17-',
    basePolarity: 10,
    nodes: [
      { x: -0.62, y: 0.14 },
      { x: -0.44, y: -0.12 },
      { x: -0.26, y: 0.14 },
      { x: -0.08, y: -0.12 },
      { x: 0.10, y: 0.14 },
      { x: 0.26, y: -0.08 },
    ],
    bonds: [
      { from: 0, to: 1 },
      { from: 1, to: 2 },
      { from: 2, to: 3 },
      { from: 3, to: 4 },
      { from: 4, to: 5 },
    ],
    sites: [
      { x: 0.46, y: -0.34, label: 'C1' },
      { x: 0.46, y: 0.34, label: 'C2' },
    ],
  },
};

export const SKELETON_ORDER: SkeletonId[] = ['isoamyl', 'salicyl', 'vanillyl', 'cinnamyl', 'octyl'];

export const RECIPES: RecipeDef[] = [
  {
    id: 'banana_isoamyl',
    scentName: 'Ripe Banana',
    chemicalName: 'Isoamyl Acetate',
    skeletonId: 'isoamyl',
    directGroups: ['COO'],
    esterificationPath: true,
    hint: 'Isoamyl + Ester (-COO-), or Esterify -OH + -COOH!',
    aromaProfile: 'Sweet Tropical Banana',
    polarityLabel: 'Moderate',
    solubilityLabel: 'Oil-Soluble',
    liquidColor: 0xf7dc6f,
    ribbonColors: [0xfae27a, 0xf7b977, 0xd8f09c],
    rewardCoins: 35,
    rewardRep: 12,
  },
  {
    id: 'wintergreen_salicyl',
    scentName: 'Wintergreen Mint',
    chemicalName: 'Methyl Salicylate',
    skeletonId: 'salicyl',
    directGroups: ['OH', 'COO'],
    esterificationPath: true,
    hint: 'Salicyl + -OH & -COO-, or Esterify -OH + -COOH!',
    aromaProfile: 'Cool Crisp Wintergreen',
    polarityLabel: 'Moderate-High',
    solubilityLabel: 'Partly Soluble',
    liquidColor: 0x7fd4b8,
    ribbonColors: [0x8ee6c8, 0xb8f0e4, 0x9bd6f2],
    rewardCoins: 42,
    rewardRep: 15,
  },
  {
    id: 'vanilla_vanillin',
    scentName: 'Golden Vanilla',
    chemicalName: 'Vanillin',
    skeletonId: 'vanillyl',
    directGroups: ['OH', 'CHO'],
    hint: 'Vanillyl Ring + Alcohol (-OH) + Aldehyde (-CHO)',
    aromaProfile: 'Creamy Sweet Vanilla Bean',
    polarityLabel: 'High',
    solubilityLabel: 'Partly Water-Soluble',
    liquidColor: 0xf5d6a7,
    ribbonColors: [0xf7ddb2, 0xf2b89b, 0xffeec9],
    rewardCoins: 40,
    rewardRep: 15,
  },
  {
    id: 'cinnamon_spice',
    scentName: 'Autumn Cinnamon',
    chemicalName: 'Cinnamaldehyde',
    skeletonId: 'cinnamyl',
    directGroups: ['CHO'],
    hint: 'Cinnamyl Chain + Aldehyde (-CHO)',
    aromaProfile: 'Warm Harvest Cinnamon Spice',
    polarityLabel: 'Moderate',
    solubilityLabel: 'Oil-Soluble',
    liquidColor: 0xd98657,
    ribbonColors: [0xe89968, 0xf4c47a, 0xd96b52],
    rewardCoins: 38,
    rewardRep: 14,
    isAutumnSpecial: true,
  },
  {
    id: 'orange_octyl',
    scentName: 'Sunlit Orange',
    chemicalName: 'Octyl Acetate',
    skeletonId: 'octyl',
    directGroups: ['COO'],
    esterificationPath: true,
    hint: 'Octyl + Ester (-COO-), or Esterify -OH + -COOH!',
    aromaProfile: 'Zesty Sweet Mandarin',
    polarityLabel: 'Low-Moderate',
    solubilityLabel: 'Oil-Soluble',
    liquidColor: 0xf5a65b,
    ribbonColors: [0xf7b26a, 0xfae08c, 0xf28c6b],
    rewardCoins: 36,
    rewardRep: 13,
    isAutumnSpecial: true,
  },
  {
    id: 'jasmine_floral',
    scentName: 'Night Jasmine',
    chemicalName: 'Methyl Anthranilate',
    skeletonId: 'salicyl',
    directGroups: ['NH2', 'COO'],
    hint: 'Salicyl Ring + Amine (-NH2) + Ester (-COO-)',
    aromaProfile: 'Lush Blooming Jasmine',
    polarityLabel: 'High',
    solubilityLabel: 'Partly Water-Soluble',
    liquidColor: 0xc9a3eb,
    ribbonColors: [0xd5b3f2, 0xf2b6d4, 0xb8d4f7],
    rewardCoins: 48,
    rewardRep: 18,
  },
  {
    id: 'spiced_clove',
    scentName: 'Harvest Clove',
    chemicalName: 'Vanillyl Acetate',
    skeletonId: 'vanillyl',
    directGroups: ['COO'],
    esterificationPath: true,
    hint: 'Vanillyl + Ester (-COO-), or Esterify -OH + -COOH!',
    aromaProfile: 'Rich Spiced Autumn Clove',
    polarityLabel: 'Moderate',
    solubilityLabel: 'Oil-Soluble',
    liquidColor: 0xc97b63,
    ribbonColors: [0xd98c72, 0xf2c27c, 0xb896d4],
    rewardCoins: 45,
    rewardRep: 16,
    isAutumnSpecial: true,
  },
  {
    id: 'rose_cinnamyl',
    scentName: 'Greenhouse Rose',
    chemicalName: 'Cinnamyl Alcohol',
    skeletonId: 'cinnamyl',
    directGroups: ['OH'],
    hint: 'Cinnamyl Chain + Alcohol (-OH)',
    aromaProfile: 'Dewy Hyacinth & Rose',
    polarityLabel: 'Moderate-High',
    solubilityLabel: 'Partly Water-Soluble',
    liquidColor: 0xeb9eb4,
    ribbonColors: [0xf5b0c4, 0xf7d2c4, 0xd8f0c8],
    rewardCoins: 32,
    rewardRep: 11,
  },
];

export const CUSTOMER_NAMES = [
  'Flora the Florist',
  'Baker Bram',
  'Tea Master Lin',
  'Countess Mallow',
  'Botanist Theo',
  'Apothecary Wren',
  'Orchardist Mae',
  'Candle Maker Ivo',
];

export function getRecipeById(id: string): RecipeDef | undefined {
  return RECIPES.find((r) => r.id === id);
}

/** Checks if two attached groups form an amusing unstable/fizzing reaction */
export function checkUnstableCombo(
  skeletonId: SkeletonId,
  groups: FunctionalGroupId[]
): string | null {
  if (groups.length < 2) return null;
  const sorted = [...groups].sort().join('+');
  // Duplicate identical reactive groups fizz!
  if (groups[0] === groups[1]) {
    return `Poof! Too much ${FUNCTIONAL_GROUPS[groups[0]].formula} — fizzy overflow!`;
  }
  // Acid + Amine forms a frothy salt cloud
  if (sorted === 'COOH+NH2') {
    return 'Poof! Acid + Amine salt froth — beaker rinsed!';
  }
  // Aldehyde + Amine forms an unstable Schiff-base cloud
  if (sorted === 'CHO+NH2') {
    return 'Poof! Aldehyde + Amine cloud — beaker rinsed!';
  }
  // Acid + Aldehyde oxidizes into a harmless bubbly puff
  if (sorted === 'CHO+COOH') {
    return 'Poof! Acidic aldehyde fizz — beaker rinsed!';
  }
  // Ester + Acid on non-compatible skeleton
  if (sorted === 'COO+COOH') {
    return 'Poof! Excess acid hydrolyzed the ester — rinsed!';
  }
  // Amine + Alcohol on non-jasmine chains fizz playfully
  if (sorted === 'NH2+OH' && skeletonId !== 'salicyl') {
    return 'Poof! Unstable floral emulsion — beaker rinsed!';
  }
  return null;
}

function groupsMatch(present: FunctionalGroupId[], required: FunctionalGroupId[]): boolean {
  if (present.length !== required.length) return false;
  const a = [...present].sort();
  const b = [...required].sort();
  return a.every((v, i) => v === b[i]);
}

export function evaluateBeaker(beaker: BeakerState): void {
  const skel = SKELETONS[beaker.skeletonId];
  const present = beaker.attachedGroups.filter((g): g is FunctionalGroupId => g !== null);

  // Check if esterification can be triggered (-OH + -COOH both attached!)
  const hasOH = present.includes('OH');
  const hasCOOH = present.includes('COOH');
  beaker.canEsterify = hasOH && hasCOOH && !beaker.esterified;

  // Polarity calculation
  let polarity = skel.basePolarity;
  for (const g of present) {
    polarity += FUNCTIONAL_GROUPS[g].polarityDelta;
  }
  if (beaker.esterified) {
    polarity = Math.min(72, Math.max(32, skel.basePolarity + 24));
  }
  polarity = Math.min(100, Math.max(5, polarity));
  beaker.polarityValue = polarity;

  if (polarity < 30) {
    beaker.polarityLabel = `Low (${polarity}%)`;
    beaker.solubilityLabel = 'Oil-Soluble';
  } else if (polarity < 58) {
    beaker.polarityLabel = `Moderate (${polarity}%)`;
    beaker.solubilityLabel = 'Partly Soluble';
  } else if (polarity < 80) {
    beaker.polarityLabel = `High (${polarity}%)`;
    beaker.solubilityLabel = 'Water-Soluble';
  } else {
    beaker.polarityLabel = `Very High (${polarity}%)`;
    beaker.solubilityLabel = 'Highly Water-Soluble';
  }

  // Match against recipes
  let matched: RecipeDef | null = null;
  for (const recipe of RECIPES) {
    if (recipe.skeletonId !== beaker.skeletonId) continue;
    if (beaker.esterified && recipe.esterificationPath) {
      matched = recipe;
      break;
    }
    if (groupsMatch(present, recipe.directGroups)) {
      matched = recipe;
      break;
    }
  }

  if (matched) {
    beaker.matchedRecipeId = matched.id;
    beaker.aromaLabel = `${matched.scentName} (${matched.chemicalName})`;
    beaker.liquidColor = matched.liquidColor;
    beaker.statusHint = beaker.esterBonus
      ? 'Esterified perfection! Serve this scent for a bonus!'
      : 'Signature scent ready! Bottle & Serve to a matching order.';
    return;
  }

  beaker.matchedRecipeId = null;

  if (beaker.canEsterify) {
    beaker.aromaLabel = 'Alcohol + Acid Blend';
    beaker.liquidColor = 0xf4c47a;
    beaker.statusHint = 'Ready for Esterification! Tap "Catalyze Ester!" or press E.';
    return;
  }

  if (present.length === 0) {
    beaker.aromaLabel = `Neutral ${skel.shortLabel}`;
    beaker.liquidColor = 0xdbeee8;
    beaker.statusHint = 'Drag or tap a reagent vial onto a glowing bond site.';
  } else if (present.length === 1) {
    const g = FUNCTIONAL_GROUPS[present[0]];
    beaker.aromaLabel = `${skel.shortLabel} ${g.shortName}`;
    beaker.liquidColor = g.colorHex;
    beaker.statusHint =
      present[0] === 'OH'
        ? 'Add -COOH to catalyze an Ester, or pair another group!'
        : present[0] === 'COOH'
          ? 'Add -OH to catalyze a fruity Ester reaction!'
          : 'Add a second functional group or switch skeletons.';
  } else {
    const g0 = FUNCTIONAL_GROUPS[present[0]];
    beaker.aromaLabel = `${g0.shortName} Blend`;
    beaker.liquidColor = g0.colorHex;
    beaker.statusHint = 'Unusual blend — adjust groups or rinse the beaker.';
  }
}

export function createInitialBeaker(id: number, unlocked: boolean): BeakerState {
  const beaker: BeakerState = {
    id,
    unlocked,
    skeletonId: id === 0 ? 'isoamyl' : id === 1 ? 'salicyl' : 'vanillyl',
    attachedGroups: [null, null],
    esterified: false,
    esterBonus: false,
    stability: 100,
    separating: false,
    fizzing: false,
    fizzTimer: 0,
    matchedRecipeId: null,
    aromaLabel: 'Neutral Isoamyl',
    polarityValue: 12,
    polarityLabel: 'Low (12%)',
    solubilityLabel: 'Oil-Soluble',
    liquidColor: 0xdbeee8,
    statusHint: 'Drag or tap a reagent vial onto a glowing bond site.',
    canEsterify: false,
  };
  evaluateBeaker(beaker);
  return beaker;
}
