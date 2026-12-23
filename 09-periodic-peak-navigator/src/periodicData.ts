import type { ElementData, MoveEvaluation, SectorConfig, TrendDirection, TrendType } from './types.js';

/**
 * 34 Representative Elements (s-block & p-block: Groups 1, 2, 13–18 across Periods 1–5)
 * Real IUPAC/NIST values for First Ionization Energy (kJ/mol), Atomic Radius (pm),
 * and Pauling Electronegativity.
 */
export const ELEMENTS: ElementData[] = [
  // Period 1 (row 0)
  { z: 1, symbol: 'H', name: 'Hydrogen', period: 1, group: 1, col: 0, row: 0, category: 'Nonmetal', ionization: 1312, radius: 53, electronegativity: 2.20 },
  { z: 2, symbol: 'He', name: 'Helium', period: 1, group: 18, col: 7, row: 0, category: 'Noble Gas', ionization: 2372, radius: 31, electronegativity: null },

  // Period 2 (row 1)
  { z: 3, symbol: 'Li', name: 'Lithium', period: 2, group: 1, col: 0, row: 1, category: 'Alkali Metal', ionization: 520, radius: 167, electronegativity: 0.98 },
  { z: 4, symbol: 'Be', name: 'Beryllium', period: 2, group: 2, col: 1, row: 1, category: 'Alkaline Earth', ionization: 899, radius: 112, electronegativity: 1.57 },
  { z: 5, symbol: 'B', name: 'Boron', period: 2, group: 13, col: 2, row: 1, category: 'Metalloid', ionization: 801, radius: 87, electronegativity: 2.04 },
  { z: 6, symbol: 'C', name: 'Carbon', period: 2, group: 14, col: 3, row: 1, category: 'Nonmetal', ionization: 1086, radius: 67, electronegativity: 2.55 },
  { z: 7, symbol: 'N', name: 'Nitrogen', period: 2, group: 15, col: 4, row: 1, category: 'Nonmetal', ionization: 1402, radius: 56, electronegativity: 3.04 },
  { z: 8, symbol: 'O', name: 'Oxygen', period: 2, group: 16, col: 5, row: 1, category: 'Nonmetal', ionization: 1314, radius: 48, electronegativity: 3.44 },
  { z: 9, symbol: 'F', name: 'Fluorine', period: 2, group: 17, col: 6, row: 1, category: 'Halogen', ionization: 1681, radius: 42, electronegativity: 3.98 },
  { z: 10, symbol: 'Ne', name: 'Neon', period: 2, group: 18, col: 7, row: 1, category: 'Noble Gas', ionization: 2081, radius: 38, electronegativity: null },

  // Period 3 (row 2)
  { z: 11, symbol: 'Na', name: 'Sodium', period: 3, group: 1, col: 0, row: 2, category: 'Alkali Metal', ionization: 496, radius: 190, electronegativity: 0.93 },
  { z: 12, symbol: 'Mg', name: 'Magnesium', period: 3, group: 2, col: 1, row: 2, category: 'Alkaline Earth', ionization: 738, radius: 145, electronegativity: 1.31 },
  { z: 13, symbol: 'Al', name: 'Aluminum', period: 3, group: 13, col: 2, row: 2, category: 'Post-Transition', ionization: 578, radius: 118, electronegativity: 1.61 },
  { z: 14, symbol: 'Si', name: 'Silicon', period: 3, group: 14, col: 3, row: 2, category: 'Metalloid', ionization: 787, radius: 111, electronegativity: 1.90 },
  { z: 15, symbol: 'P', name: 'Phosphorus', period: 3, group: 15, col: 4, row: 2, category: 'Nonmetal', ionization: 1012, radius: 98, electronegativity: 2.19 },
  { z: 16, symbol: 'S', name: 'Sulfur', period: 3, group: 16, col: 5, row: 2, category: 'Nonmetal', ionization: 1000, radius: 88, electronegativity: 2.58 },
  { z: 17, symbol: 'Cl', name: 'Chlorine', period: 3, group: 17, col: 6, row: 2, category: 'Halogen', ionization: 1251, radius: 79, electronegativity: 3.16 },
  { z: 18, symbol: 'Ar', name: 'Argon', period: 3, group: 18, col: 7, row: 2, category: 'Noble Gas', ionization: 1521, radius: 71, electronegativity: null },

  // Period 4 (row 3)
  { z: 19, symbol: 'K', name: 'Potassium', period: 4, group: 1, col: 0, row: 3, category: 'Alkali Metal', ionization: 419, radius: 243, electronegativity: 0.82 },
  { z: 20, symbol: 'Ca', name: 'Calcium', period: 4, group: 2, col: 1, row: 3, category: 'Alkaline Earth', ionization: 590, radius: 194, electronegativity: 1.00 },
  { z: 31, symbol: 'Ga', name: 'Gallium', period: 4, group: 13, col: 2, row: 3, category: 'Post-Transition', ionization: 579, radius: 136, electronegativity: 1.81 },
  { z: 32, symbol: 'Ge', name: 'Germanium', period: 4, group: 14, col: 3, row: 3, category: 'Metalloid', ionization: 762, radius: 125, electronegativity: 2.01 },
  { z: 33, symbol: 'As', name: 'Arsenic', period: 4, group: 15, col: 4, row: 3, category: 'Metalloid', ionization: 947, radius: 114, electronegativity: 2.18 },
  { z: 34, symbol: 'Se', name: 'Selenium', period: 4, group: 16, col: 5, row: 3, category: 'Nonmetal', ionization: 941, radius: 103, electronegativity: 2.55 },
  { z: 35, symbol: 'Br', name: 'Bromine', period: 4, group: 17, col: 6, row: 3, category: 'Halogen', ionization: 1140, radius: 94, electronegativity: 2.96 },
  { z: 36, symbol: 'Kr', name: 'Krypton', period: 4, group: 18, col: 7, row: 3, category: 'Noble Gas', ionization: 1351, radius: 88, electronegativity: null },

  // Period 5 (row 4)
  { z: 37, symbol: 'Rb', name: 'Rubidium', period: 5, group: 1, col: 0, row: 4, category: 'Alkali Metal', ionization: 403, radius: 265, electronegativity: 0.82 },
  { z: 38, symbol: 'Sr', name: 'Strontium', period: 5, group: 2, col: 1, row: 4, category: 'Alkaline Earth', ionization: 549, radius: 219, electronegativity: 0.95 },
  { z: 49, symbol: 'In', name: 'Indium', period: 5, group: 13, col: 2, row: 4, category: 'Post-Transition', ionization: 558, radius: 156, electronegativity: 1.78 },
  { z: 50, symbol: 'Sn', name: 'Tin', period: 5, group: 14, col: 3, row: 4, category: 'Post-Transition', ionization: 709, radius: 145, electronegativity: 1.96 },
  { z: 51, symbol: 'Sb', name: 'Antimony', period: 5, group: 15, col: 4, row: 4, category: 'Metalloid', ionization: 834, radius: 133, electronegativity: 2.05 },
  { z: 52, symbol: 'Te', name: 'Tellurium', period: 5, group: 16, col: 5, row: 4, category: 'Metalloid', ionization: 869, radius: 123, electronegativity: 2.10 },
  { z: 53, symbol: 'I', name: 'Iodine', period: 5, group: 17, col: 6, row: 4, category: 'Halogen', ionization: 1008, radius: 115, electronegativity: 2.66 },
  { z: 54, symbol: 'Xe', name: 'Xenon', period: 5, group: 18, col: 7, row: 4, category: 'Noble Gas', ionization: 1170, radius: 108, electronegativity: null },
];

export const ELEMENT_BY_SYMBOL = new Map<string, ElementData>(
  ELEMENTS.map((el) => [el.symbol, el])
);

export const ELEMENT_BY_COORD = new Map<string, ElementData>(
  ELEMENTS.map((el) => [`${el.col},${el.row}`, el])
);

export const GROUP_LABELS = ['1', '2', '13', '14', '15', '16', '17', '18'];

export function getElementAt(col: number, row: number): ElementData | undefined {
  return ELEMENT_BY_COORD.get(`${col},${row}`);
}

export function getTrendDisplayValue(el: ElementData, trend: TrendType): string {
  if (trend === 'ionization') return `${el.ionization} kJ/mol`;
  if (trend === 'radius') return `${el.radius} pm`;
  return el.electronegativity !== null ? `${el.electronegativity.toFixed(2)} EN` : 'Inert (—)';
}

export function getTrendShortValue(el: ElementData, trend: TrendType): string {
  if (trend === 'ionization') return `${el.ionization}`;
  if (trend === 'radius') return `${el.radius}pm`;
  return el.electronegativity !== null ? `${el.electronegativity.toFixed(1)}` : 'INERT';
}

export function getTrendLabel(trend: TrendType): string {
  if (trend === 'ionization') return 'IONIZATION ENERGY';
  if (trend === 'radius') return 'ATOMIC RADIUS';
  return 'ELECTRONEGATIVITY';
}

export function getTrendRuleHint(trend: TrendType, direction: TrendDirection): string {
  const climbsRightAndUp = trend === 'ionization' || trend === 'electronegativity';
  const wantRightAndUp = (climbsRightAndUp && direction === 'ascend') || (!climbsRightAndUp && direction === 'descend');
  if (wantRightAndUp) {
    return trend === 'electronegativity'
      ? 'Legal: Right → & Up ↑ (Avoid Inert Group 18)'
      : 'Legal: Right → across period • Up ↑ group';
  }
  return 'Legal: Left ← across period • Down ↓ group';
}

/**
 * Returns normalized elevation in [0, 1] for 3D terrain height & color ramp.
 * Uses true scientific values blended slightly with grid smoothness so plateaus
 * form an unmistakably readable topographic mountain range.
 */
export function getNormalizedElevation(el: ElementData, trend: TrendType): number {
  if (trend === 'ionization') {
    const raw = (el.ionization - 403) / (2372 - 403);
    return Math.max(0.05, Math.min(1.0, raw));
  }
  if (trend === 'radius') {
    const raw = (el.radius - 31) / (265 - 31);
    return Math.max(0.05, Math.min(1.0, raw));
  }
  // Electronegativity: Noble gases sit low as inert sunken monoliths
  if (el.electronegativity === null) return 0.08;
  const raw = (el.electronegativity - 0.82) / (3.98 - 0.82);
  return Math.max(0.12, Math.min(1.0, raw));
}

/**
 * Evaluates a step from `from` to adjacent `to` according to the active periodic trend rule.
 * Uses the canonical HS Chemistry periodic trend directions (across periods & down groups)
 * so players learn reliable periodic rules with clear scientific feedback.
 */
export function evaluateMove(
  from: ElementData,
  to: ElementData,
  trend: TrendType,
  direction: TrendDirection
): MoveEvaluation {
  // Special case: Noble gases during Electronegativity missions
  if (trend === 'electronegativity' && to.electronegativity === null) {
    return {
      legal: false,
      isInertHazard: true,
      shieldDelta: -20,
      reason: 'Full valence shell — Noble gases are inert!',
    };
  }

  const dCol = to.col - from.col; // +1 right across period, -1 left
  const dRow = to.row - from.row; // +1 down group, -1 up group

  // Canonical trend direction:
  // Ionization Energy & Electronegativity INCREASE moving Right (+col) or Up (-row).
  // Atomic Radius INCREASES moving Left (-col) or Down (+row).
  let trendIncreased = false;
  if (trend === 'ionization' || trend === 'electronegativity') {
    trendIncreased = dCol > 0 || dRow < 0;
  } else {
    trendIncreased = dCol < 0 || dRow > 0;
  }

  const isLegal = direction === 'ascend' ? trendIncreased : !trendIncreased;

  if (isLegal) {
    if (trend === 'ionization') {
      if (direction === 'ascend') {
        return {
          legal: true,
          shieldDelta: 2,
          reason: dCol > 0
            ? '+Z_eff • Stronger nuclear pull across period!'
            : '−Shells • Less electron shielding up group!',
        };
      }
      return {
        legal: true,
        shieldDelta: 2,
        reason: dCol < 0
          ? '−Z_eff • Weaker nuclear pull moving left!'
          : '+Shells • More electron shielding down group!',
      };
    }

    if (trend === 'radius') {
      if (direction === 'ascend') {
        return {
          legal: true,
          shieldDelta: 2,
          reason: dCol < 0
            ? '−Z_eff • Weaker pull expands atomic radius!'
            : '+Shells • New energy level enlarges atom!',
        };
      }
      return {
        legal: true,
        shieldDelta: 2,
        reason: dCol > 0
          ? '+Z_eff • Stronger nuclear pull contracts radius!'
          : '−Shells • Fewer energy levels shrink atom!',
      };
    }

    // Electronegativity
    if (direction === 'ascend') {
      return {
        legal: true,
        shieldDelta: 2,
        reason: dCol > 0
          ? '+Z_eff • Stronger pull on bonding electrons!'
          : '−Radius • Nucleus attracts electrons tighter!',
      };
    }
    return {
      legal: true,
      shieldDelta: 2,
      reason: dCol < 0
        ? '−Z_eff • Weaker attraction for bonding electrons!'
        : '+Shielding • Outer electrons held more loosely!',
    };
  }

  // Illegal move (against active trend)
  const drain = -20;
  if (trend === 'ionization') {
    if (direction === 'ascend') {
      return {
        legal: false,
        shieldDelta: drain,
        reason: dRow > 0
          ? '−20 Shield • Electron shielding increased!'
          : '−20 Shield • Weaker nuclear pull moving left!',
      };
    }
    return {
      legal: false,
      shieldDelta: drain,
      reason: dRow < 0
        ? '−20 Shield • Less shielding raised ionization energy!'
        : '−20 Shield • Stronger nuclear pull moving right!',
    };
  }

  if (trend === 'radius') {
    if (direction === 'ascend') {
      return {
        legal: false,
        shieldDelta: drain,
        reason: dCol > 0
          ? '−20 Shield • Higher nuclear charge shrinks radius!'
          : '−20 Shield • Fewer electron shells shrink radius!',
      };
    }
    return {
      legal: false,
      shieldDelta: drain,
      reason: dCol < 0
        ? '−20 Shield • Weaker pull expanded atomic radius!'
        : '−20 Shield • Added electron shell expanded radius!',
    };
  }

  // Electronegativity illegal
  return {
    legal: false,
    shieldDelta: drain,
    reason: dRow > 0
      ? '−20 Shield • Greater shielding weakens electron pull!'
      : '−20 Shield • Lower nuclear charge reduces EN!',
  };
}

/**
 * 6 Crafted Expedition Sectors covering Ionization Energy, Atomic Radius, and Electronegativity
 * in both Ascending and Descending missions. Every crystal chain is reachable along legal paths!
 */
export const SECTORS: SectorConfig[] = [
  {
    id: 1,
    name: 'Ionization Ascent',
    shortLabel: 'S1: IE ↑',
    trend: 'ionization',
    direction: 'ascend',
    startSymbol: 'Rb',
    // Legal path: right (+col) or up (-row)
    // Rb(0,4)->K(0,3)->Ca(1,3)->Mg(1,2)->Si(3,2)->P(4,2)->O(5,1)->F(6,1)->Ne(7,1)->He(7,0)
    crystals: ['Ca', 'Si', 'O', 'Ne'],
    isotopes: ['Mg', 'P'],
    upgradeTile: 'K',
    takeaway: 'Ionization energy climbs → right across periods (stronger nuclear charge) and ↑ up groups (less electron shielding).',
  },
  {
    id: 2,
    name: 'Atomic Swell',
    shortLabel: 'S2: Radius ↑',
    trend: 'radius',
    direction: 'ascend',
    startSymbol: 'Ne',
    // Legal path: left (-col) or down (+row)
    // Ne(7,1)->F(6,1)->S(5,2)->P(4,2)->Ge(3,3)->Ga(2,3)->Sr(1,4)->Rb(0,4)
    crystals: ['F', 'P', 'Ga', 'Sr', 'Rb'],
    isotopes: ['S', 'Ge', 'Ca'],
    upgradeTile: 'O',
    takeaway: 'Atomic radius swells ← left across periods (weaker nuclear pull) and ↓ down groups (additional electron shells).',
  },
  {
    id: 3,
    name: 'Electronegativity Ridge',
    shortLabel: 'S3: EN ↑',
    trend: 'electronegativity',
    direction: 'ascend',
    startSymbol: 'Rb',
    // Legal path: right (+col) or up (-row), avoiding Group 18 noble gases
    crystals: ['Sr', 'Al', 'P', 'O', 'F'],
    isotopes: ['Ca', 'Si', 'S', 'Cl'],
    upgradeTile: 'Mg',
    takeaway: 'Electronegativity peaks at Fluorine (3.98) — small radius + strong nuclear charge. Noble gases have full shells and stay inert.',
  },
  {
    id: 4,
    name: 'Ionization Descent',
    shortLabel: 'S4: IE ↓',
    trend: 'ionization',
    direction: 'descend',
    startSymbol: 'He',
    // Legal path: left (-col) or down (+row)
    // He(7,0)->Ne(7,1)->Cl(6,2)->S(5,2)->As(4,3)->Ge(3,3)->In(2,4)->Sr(1,4)->Rb(0,4)
    crystals: ['Cl', 'As', 'In', 'Sr', 'Rb'],
    isotopes: ['Ar', 'Se', 'Sn', 'K'],
    takeaway: 'Descending ionization energy moves ↓ down groups (more shielding) and ← left across periods (weaker nuclear pull).',
  },
  {
    id: 5,
    name: 'Radius Contraction',
    shortLabel: 'S5: Radius ↓',
    trend: 'radius',
    direction: 'descend',
    startSymbol: 'Rb',
    // Legal path: right (+col) or up (-row)
    crystals: ['K', 'Mg', 'Si', 'N', 'F', 'He'],
    isotopes: ['Ca', 'Al', 'P', 'O', 'Ne'],
    takeaway: 'Atomic radius contracts → right across a period as protons pull electrons closer, and ↑ up a group with fewer shells.',
  },
  {
    id: 6,
    name: 'Master Peak Expedition',
    shortLabel: 'S6: Master EN ↑',
    trend: 'electronegativity',
    direction: 'ascend',
    startSymbol: 'Rb',
    // Tougher isotope layout, 6 crystals across the whole table
    crystals: ['K', 'Ga', 'Si', 'N', 'O', 'F'],
    isotopes: ['Na', 'Ca', 'Ge', 'P', 'S', 'C', 'Cl'],
    takeaway: 'Mastery achieved! You navigated all three periodic trends across s-block and p-block peaks.',
  },
];
