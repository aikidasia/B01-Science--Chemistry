import {
  AlloyEntry,
  AtomDefinition,
  AtomKind,
  BaseMetal,
  ForgeOrder,
  ImpurityKind,
  LatticeEvaluation,
  LatticeSite,
} from '../types';

export const ATOMS: Record<AtomKind, AtomDefinition> = {
  Cu: {
    symbol: 'Cu',
    name: 'Copper',
    siteType: 'base',
    radiusRatio: 1.0,
    fillHex: 0xd9733a,
    rimHex: 0xffbc85,
    textHex: '#1c0f08',
    cssColor: '#d9733a',
    description: 'Uniform Cu²⁺ cations in a dense sea of mobile valence electrons.',
  },
  Fe: {
    symbol: 'Fe',
    name: 'Iron',
    siteType: 'base',
    radiusRatio: 1.0,
    fillHex: 0x8296ab,
    rimHex: 0xd1e2f2,
    textHex: '#0e141c',
    cssColor: '#8296ab',
    description: 'Strong Fe²⁺ cation lattice with interstitial pockets ideal for Carbon.',
  },
  Sn: {
    symbol: 'Sn',
    name: 'Tin',
    siteType: 'substitutional',
    radiusRatio: 1.24,
    fillHex: 0xbac7d4,
    rimHex: 0xf0f7ff,
    textHex: '#131a22',
    cssColor: '#bac7d4',
    description: 'Larger substitutional atom that disrupts uniform slip planes (Bronze).',
  },
  Zn: {
    symbol: 'Zn',
    name: 'Zinc',
    siteType: 'substitutional',
    radiusRatio: 1.07,
    fillHex: 0xe3be4f,
    rimHex: 0xfff3b0,
    textHex: '#211804',
    cssColor: '#e3be4f',
    description: 'Medium substitutional atom balancing conductivity and ductility (Brass).',
  },
  Ni: {
    symbol: 'Ni',
    name: 'Nickel',
    siteType: 'substitutional',
    radiusRatio: 0.99,
    fillHex: 0x6ec2aa,
    rimHex: 0xcdf7ea,
    textHex: '#091f19',
    cssColor: '#6ec2aa',
    description: 'Tough substitutional atom with minimal electron scattering.',
  },
  C: {
    symbol: 'C',
    name: 'Carbon',
    siteType: 'interstitial',
    radiusRatio: 0.56,
    fillHex: 0x3b4452,
    rimHex: 0xffa64d,
    textHex: '#fff5eb',
    cssColor: '#ff9d3b',
    description: 'Tiny interstitial atom that wedges between cations to lock slip planes.',
  },
};

export const ALLOY_CODEX: AlloyEntry[] = [
  {
    id: 'pure_copper',
    name: 'Pure Copper',
    formula: '100% Cu',
    baseMetal: 'Cu',
    summary: 'Ultra-high electrical conductivity, very malleable.',
    chemistryNote:
      'Uniform Cu²⁺ rows slide effortlessly over one another along slip planes while delocalized electrons flow almost unimpeded.',
    targetStrengthLabel: 'Strength ~22%',
    targetConductivityLabel: 'Conductivity ~98%',
  },
  {
    id: 'bronze',
    name: 'Bronze',
    formula: 'Cu + Sn (Substitutional)',
    baseMetal: 'Cu',
    summary: 'Hard, impact-resistant copper alloy with steady conductivity.',
    chemistryNote:
      'Larger Tin (Sn) atoms replace Copper cations, warping the crystal rows so slip planes snag under hammer impact.',
    targetStrengthLabel: 'Strength 58–82%',
    targetConductivityLabel: 'Conductivity 62–82%',
  },
  {
    id: 'brass',
    name: 'Brass',
    formula: 'Cu + Zn (Substitutional)',
    baseMetal: 'Cu',
    summary: 'Golden, conductive, moderately strengthened copper alloy.',
    chemistryNote:
      'Zinc (Zn) atoms are close in size to Copper, gently stiffening slip planes while preserving a bright, fast-moving electron sea.',
    targetStrengthLabel: 'Strength 42–64%',
    targetConductivityLabel: 'Conductivity 78–92%',
  },
  {
    id: 'cupronickel',
    name: 'Cupronickel',
    formula: 'Cu + Ni (Substitutional)',
    baseMetal: 'Cu',
    summary: 'Corrosion-resistant conductor with smooth electron flow.',
    chemistryNote:
      'Nickel (Ni) fits cleanly into Copper lattice sites, boosting yield strength with low electron scattering.',
    targetStrengthLabel: 'Strength 50–72%',
    targetConductivityLabel: 'Conductivity 76–90%',
  },
  {
    id: 'mild_steel',
    name: 'Mild Steel',
    formula: 'Fe + C (Interstitial)',
    baseMetal: 'Fe',
    summary: 'Tough, ductile structural steel that resists bending.',
    chemistryNote:
      'Small Carbon (C) atoms wedge into interstitial gaps between Iron cations, locking slip planes without breaking metallic bonding.',
    targetStrengthLabel: 'Strength 68–84%',
    targetConductivityLabel: 'Conductivity 58–74%',
  },
  {
    id: 'high_carbon_steel',
    name: 'High-Carbon Steel',
    formula: 'Fe + 5–6 C (Interstitial)',
    baseMetal: 'Fe',
    summary: 'Ultra-hard anvil-grade steel on the edge of brittleness.',
    chemistryNote:
      'Dense interstitial Carbon pins nearly every slip plane in Iron. Add too much more, however, and the lattice turns brittle!',
    targetStrengthLabel: 'Strength 84–96%',
    targetConductivityLabel: 'Conductivity 46–62%',
  },
  {
    id: 'nickel_steel',
    name: 'Nickel-Steel Alloy',
    formula: 'Fe + Ni + C (Dual Alloy)',
    baseMetal: 'Fe',
    summary: 'Hybrid substitutional + interstitial super-alloy.',
    chemistryNote:
      'Nickel strengthens the Iron framework while Carbon wedges into interstitial gaps—maximizing toughness and steady current.',
    targetStrengthLabel: 'Strength 82–96%',
    targetConductivityLabel: 'Conductivity 58–72%',
  },
];

export const FORGE_ORDERS: ForgeOrder[] = [
  {
    id: 1,
    title: 'Order 1: Pure Copper Busbar',
    baseMetal: 'Cu',
    minStrength: 15,
    minConductivity: 90,
    maxBrittleness: 78,
    hint: 'Strike pure Copper first to see high conductivity and malleable slip-plane sliding!',
    preferredAlloyId: 'pure_copper',
  },
  {
    id: 2,
    title: 'Order 2: Bronze Bearing',
    baseMetal: 'Cu',
    minStrength: 58,
    minConductivity: 62,
    maxBrittleness: 78,
    hint: 'Drag 3–5 large Tin (Sn) atoms onto Copper sites to distort slip planes.',
    preferredAlloyId: 'bronze',
  },
  {
    id: 3,
    title: 'Order 3: Brass Terminal Pin',
    baseMetal: 'Cu',
    minStrength: 42,
    minConductivity: 78,
    maxBrittleness: 78,
    hint: 'Insert 3–5 Zinc (Zn) atoms into Copper sites for high conductivity + strength.',
    preferredAlloyId: 'brass',
  },
  {
    id: 4,
    title: 'Order 4: Mild Steel Frame',
    baseMetal: 'Fe',
    minStrength: 68,
    minConductivity: 58,
    maxBrittleness: 78,
    hint: 'Wedge 2–4 tiny Carbon (C) atoms into the diamond interstitial gaps between Iron cations!',
    preferredAlloyId: 'mild_steel',
  },
  {
    id: 5,
    title: 'Order 5: High-Carbon Anvil Plate',
    baseMetal: 'Fe',
    minStrength: 84,
    minConductivity: 46,
    maxBrittleness: 78,
    hint: 'Place 5–6 Carbon (C) atoms across both interstitial rows—avoid filling all 8 or it shatters!',
    preferredAlloyId: 'high_carbon_steel',
  },
  {
    id: 6,
    title: 'Order 6: Nickel-Steel Core',
    baseMetal: 'Fe',
    minStrength: 82,
    minConductivity: 58,
    maxBrittleness: 78,
    hint: 'Combine 2–3 Nickel (Ni) in Iron sites with 2–4 Carbon (C) in interstitial gaps!',
    preferredAlloyId: 'nickel_steel',
  },
];

export function getOrderByIndex(index: number): ForgeOrder {
  if (index < FORGE_ORDERS.length) {
    return FORGE_ORDERS[index];
  }
  const cycle = (index - FORGE_ORDERS.length) % 4;
  const orderNum = index + 1;
  if (cycle === 0) {
    return {
      id: orderNum,
      title: `Contract #${orderNum}: Heavy Bronze Coil`,
      baseMetal: 'Cu',
      minStrength: 66,
      minConductivity: 64,
      maxBrittleness: 78,
      hint: 'Mix Tin (Sn) and Nickel (Ni) in Copper for heavy impact resistance.',
    };
  }
  if (cycle === 1) {
    return {
      id: orderNum,
      title: `Contract #${orderNum}: High-Load Steel`,
      baseMetal: 'Fe',
      minStrength: 86,
      minConductivity: 50,
      maxBrittleness: 78,
      hint: 'Lock both slip planes in Iron with Carbon (C) without exceeding brittleness.',
    };
  }
  if (cycle === 2) {
    return {
      id: orderNum,
      title: `Contract #${orderNum}: Marine Conductor`,
      baseMetal: 'Cu',
      minStrength: 54,
      minConductivity: 78,
      maxBrittleness: 78,
      hint: 'Alloy Copper with Nickel (Ni) or Zinc (Zn) to keep electron flow brisk.',
    };
  }
  return {
    id: orderNum,
    title: `Contract #${orderNum}: Turbine Super-Steel`,
    baseMetal: 'Fe',
    minStrength: 85,
    minConductivity: 60,
    maxBrittleness: 78,
    hint: 'Pair Nickel (Ni) substitutional atoms with interstitial Carbon (C) in Iron.',
  };
}

export function createInitialLattice(baseMetal: BaseMetal): LatticeSite[] {
  const sites: LatticeSite[] = [];
  // 3 rows x 5 cols substitutional cation sites
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      sites.push({
        id: `sub_${row}_${col}`,
        row,
        col,
        siteType: 'substitutional',
        atom: baseMetal,
        offsetX: 0,
        offsetY: 0,
        jitterX: 0,
        jitterY: 0,
      });
    }
  }
  // 2 rows x 4 cols interstitial pockets between the 3 cation rows
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      sites.push({
        id: `int_${row}_${col}`,
        row,
        col,
        siteType: 'interstitial',
        atom: null,
        offsetX: 0,
        offsetY: 0,
        jitterX: 0,
        jitterY: 0,
      });
    }
  }
  return sites;
}

export function evaluateLattice(baseMetal: BaseMetal, sites: LatticeSite[]): LatticeEvaluation {
  const counts: Record<ImpurityKind, number> = { Sn: 0, Zn: 0, Ni: 0, C: 0 };
  const rowsWithSub = new Set<number>();
  const rowsWithInt = new Set<number>();

  for (const s of sites) {
    if (s.siteType === 'substitutional' && s.atom && s.atom !== baseMetal) {
      counts[s.atom as ImpurityKind]++;
      rowsWithSub.add(s.row);
    } else if (s.siteType === 'interstitial' && s.atom === 'C') {
      counts.C++;
      rowsWithInt.add(s.row);
    }
  }

  let strength = baseMetal === 'Cu' ? 22 : 38;
  let conductivity = baseMetal === 'Cu' ? 98 : 78;
  let brittleness = 8;

  // Substitutional effects
  strength += counts.Sn * 12.5 + counts.Zn * 6.5 + counts.Ni * 8.5;
  conductivity -= counts.Sn * 5.6 + counts.Zn * 2.8 + counts.Ni * 2.4;
  brittleness += counts.Sn * 8.5 + counts.Zn * 3.0 + counts.Ni * 3.2;

  // Interstitial Carbon effects (most effective in Iron; awkward in Copper)
  if (baseMetal === 'Fe') {
    strength += counts.C * 10.5;
    conductivity -= counts.C * 4.4;
    brittleness += counts.C * 10.2;
    if (counts.C >= 7) {
      brittleness += (counts.C - 6) * 16;
    }
  } else {
    // Carbon doesn't dissolve cleanly in Copper—causes brittle pockets
    strength += counts.C * 5.0;
    conductivity -= counts.C * 8.5;
    brittleness += counts.C * 17.5;
  }

  // Row distribution bonus: locking multiple slip planes is much stronger!
  if (rowsWithInt.size === 2) {
    strength += 8;
  }
  if (rowsWithSub.size >= 2) {
    strength += 5;
  }

  const totalImpurities = counts.Sn + counts.Zn + counts.Ni + counts.C;
  if (totalImpurities > 9) {
    const excess = totalImpurities - 9;
    brittleness += excess * 10;
    conductivity -= excess * 5;
  }

  strength = Math.max(5, Math.min(99, Math.round(strength)));
  conductivity = Math.max(8, Math.min(99, Math.round(conductivity)));
  brittleness = Math.max(5, Math.min(100, Math.round(brittleness)));

  const isBrittleFail = brittleness > 78;
  const slipLockRatio = Math.min(1, Math.max(0, (strength - 22) / 68));

  // Identify canonical alloy for Codex
  let identifiedId: string | null = null;
  if (baseMetal === 'Cu') {
    if (totalImpurities === 0) {
      identifiedId = 'pure_copper';
    } else if (counts.Sn >= 2 && counts.Sn <= 6 && counts.C === 0 && counts.Sn >= counts.Zn && counts.Sn >= counts.Ni) {
      identifiedId = 'bronze';
    } else if (counts.Zn >= 3 && counts.Zn <= 6 && counts.C === 0 && counts.Sn === 0) {
      identifiedId = 'brass';
    } else if (counts.Ni >= 3 && counts.Ni <= 6 && counts.C === 0 && counts.Sn === 0) {
      identifiedId = 'cupronickel';
    }
  } else {
    if (counts.Ni >= 2 && counts.C >= 2 && !isBrittleFail) {
      identifiedId = 'nickel_steel';
    } else if (counts.C >= 5 && counts.C <= 6 && !isBrittleFail) {
      identifiedId = 'high_carbon_steel';
    } else if (counts.C >= 2 && counts.C <= 4 && !isBrittleFail) {
      identifiedId = 'mild_steel';
    }
  }

  const identifiedAlloy = identifiedId
    ? ALLOY_CODEX.find((a) => a.id === identifiedId) ?? null
    : null;

  return {
    strength,
    conductivity,
    brittleness,
    isBrittleFail,
    identifiedAlloy,
    counts,
    slipLockRatio,
  };
}
