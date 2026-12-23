import { LevelDef, SpeciesTerm } from './types';

/**
 * Formats a canonical chemical formula like "Fe2O3(s)" or "CO2(g)" into
 * clean editorial HTML with proper subscripts and styled phase tags.
 */
export function formatFormulaHTML(id: string): string {
  const match = id.match(/^(.+?)(\([a-z]+\))$/);
  const formulaPart = match ? match[1] : id;
  const statePart = match ? match[2] : '';

  const formattedFormula = formulaPart.replace(
    /([A-Za-z\)])(\d+)/g,
    '$1<sub>$2</sub>'
  );
  const formattedState = statePart
    ? `<span class="phase-tag">${statePart}</span>`
    : '';
  return `${formattedFormula}${formattedState}`;
}

export function formatTermHTML(term: SpeciesTerm): string {
  const coeffHtml =
    term.coeff > 1 ? `<span class="coeff">${term.coeff}</span>` : '';
  return `<span class="chem-term">${coeffHtml}${formatFormulaHTML(term.id)}</span>`;
}

export function formatSideHTML(terms: SpeciesTerm[]): string {
  if (terms.length === 0) {
    return '<span class="chem-empty">—</span>';
  }
  return terms
    .map((t) => formatTermHTML(t))
    .join(' <span class="chem-plus">+</span> ');
}

export function formatDeltaH(value: number): string {
  if (value > 0) return `+${value} kJ`;
  if (value < 0) return `−${Math.abs(value)} kJ`;
  return `0 kJ`;
}

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    name: 'Carbon Ridge Trail',
    subtitle: 'Survey I • Reversing & Scaling',
    elevationLabel: 'ΔH Trail: −221 kJ',
    targetReactants: [
      { id: 'C(s)', coeff: 2 },
      { id: 'O2(g)', coeff: 1 },
    ],
    targetProducts: [{ id: 'CO(g)', coeff: 2 }],
    targetDeltaH: -221,
    slotCount: 2,
    cards: [
      {
        id: 'l1_c1',
        code: 'DETOUR A',
        title: 'Complete Carbon Combustion',
        reactants: [
          { id: 'C(s)', coeff: 1 },
          { id: 'O2(g)', coeff: 1 },
        ],
        products: [{ id: 'CO2(g)', coeff: 1 }],
        deltaH: -394,
      },
      {
        id: 'l1_c2',
        code: 'DETOUR B',
        title: 'Carbon Monoxide Oxidation',
        reactants: [
          { id: 'CO(g)', coeff: 2 },
          { id: 'O2(g)', coeff: 1 },
        ],
        products: [{ id: 'CO2(g)', coeff: 2 }],
        deltaH: -567,
      },
    ],
    neutralizers: 0,
    glyphs: 0,
    rivalEnabled: false,
    rivalIntervalSec: 0,
    hint: 'Place both detours, scale Detour A to ×2, and Flip Detour B so 2 CO₂(g) cancels out.',
  },
  {
    id: 2,
    name: 'Sulfur Spire Ascent',
    subtitle: 'Survey II • Volatile Fumes',
    elevationLabel: 'ΔH Trail: −792 kJ',
    targetReactants: [
      { id: 'S(s)', coeff: 2 },
      { id: 'O2(g)', coeff: 3 },
    ],
    targetProducts: [{ id: 'SO3(g)', coeff: 2 }],
    targetDeltaH: -792,
    slotCount: 2,
    cards: [
      {
        id: 'l2_c1',
        code: 'DETOUR A',
        title: 'Sulfur Dioxide Roasting',
        reactants: [
          { id: 'S(s)', coeff: 1 },
          { id: 'O2(g)', coeff: 1 },
        ],
        products: [{ id: 'SO2(g)', coeff: 1 }],
        deltaH: -297,
        volatile: true,
      },
      {
        id: 'l2_c2',
        code: 'DETOUR B',
        title: 'Sulfur Trioxide Thermal Split',
        reactants: [{ id: 'SO3(g)', coeff: 2 }],
        products: [
          { id: 'SO2(g)', coeff: 2 },
          { id: 'O2(g)', coeff: 1 },
        ],
        deltaH: 198,
      },
    ],
    neutralizers: 2,
    glyphs: 0,
    rivalEnabled: false,
    rivalIntervalSec: 0,
    hint: 'Drop a Neutralizer on the Volatile sulfur step to absorb fumes, scale Detour A to ×2, and Flip Detour B.',
  },
  {
    id: 3,
    name: 'Ethene Ridge Crossing',
    subtitle: 'Survey III • Rival Cartel Sabotage',
    elevationLabel: 'ΔH Trail: +52 kJ',
    targetReactants: [
      { id: 'C(s)', coeff: 2 },
      { id: 'H2(g)', coeff: 2 },
    ],
    targetProducts: [{ id: 'C2H4(g)', coeff: 1 }],
    targetDeltaH: 52,
    slotCount: 3,
    cards: [
      {
        id: 'l3_c1',
        code: 'DETOUR A',
        title: 'Graphite Oxidation',
        reactants: [
          { id: 'C(s)', coeff: 1 },
          { id: 'O2(g)', coeff: 1 },
        ],
        products: [{ id: 'CO2(g)', coeff: 1 }],
        deltaH: -394,
      },
      {
        id: 'l3_c2',
        code: 'DETOUR B',
        title: 'Hydrogen Condensation',
        reactants: [
          { id: 'H2(g)', coeff: 2 },
          { id: 'O2(g)', coeff: 1 },
        ],
        products: [{ id: 'H2O(l)', coeff: 2 }],
        deltaH: -572,
      },
      {
        id: 'l3_c3',
        code: 'DETOUR C',
        title: 'Ethene Combustion',
        reactants: [
          { id: 'C2H4(g)', coeff: 1 },
          { id: 'O2(g)', coeff: 3 },
        ],
        products: [
          { id: 'CO2(g)', coeff: 2 },
          { id: 'H2O(l)', coeff: 2 },
        ],
        deltaH: -1412,
      },
    ],
    neutralizers: 1,
    glyphs: 2,
    rivalEnabled: true,
    rivalIntervalSec: 12,
    hint: 'Use Protective Glyphs to shield key steps from the Rival Cartel. Scale Detour A ×2, keep B ×1, and Flip C.',
  },
  {
    id: 4,
    name: 'Ostwald Valley Circuit',
    subtitle: 'Survey IV • Fumes & Rival Agents',
    elevationLabel: 'ΔH Trail: −906 kJ',
    targetReactants: [
      { id: 'NH3(g)', coeff: 4 },
      { id: 'O2(g)', coeff: 5 },
    ],
    targetProducts: [
      { id: 'NO(g)', coeff: 4 },
      { id: 'H2O(g)', coeff: 6 },
    ],
    targetDeltaH: -906,
    slotCount: 3,
    cards: [
      {
        id: 'l4_c1',
        code: 'DETOUR A',
        title: 'Ammonia Synthesis',
        reactants: [
          { id: 'N2(g)', coeff: 1 },
          { id: 'H2(g)', coeff: 3 },
        ],
        products: [{ id: 'NH3(g)', coeff: 2 }],
        deltaH: -92,
        volatile: true,
      },
      {
        id: 'l4_c2',
        code: 'DETOUR B',
        title: 'Nitric Oxide Arc',
        reactants: [
          { id: 'N2(g)', coeff: 1 },
          { id: 'O2(g)', coeff: 1 },
        ],
        products: [{ id: 'NO(g)', coeff: 2 }],
        deltaH: 181,
      },
      {
        id: 'l4_c3',
        code: 'DETOUR C',
        title: 'Steam Formation',
        reactants: [
          { id: 'H2(g)', coeff: 2 },
          { id: 'O2(g)', coeff: 1 },
        ],
        products: [{ id: 'H2O(g)', coeff: 2 }],
        deltaH: -484,
      },
    ],
    neutralizers: 2,
    glyphs: 2,
    rivalEnabled: true,
    rivalIntervalSec: 10,
    hint: 'Flip Detour A at ×2, scale Detour B to ×2, and scale Detour C to ×3 so N₂(g) and H₂(g) cancel cleanly.',
  },
  {
    id: 5,
    name: 'Propane Summit Traverse',
    subtitle: 'Survey V • 4-Step Master Route',
    elevationLabel: 'ΔH Trail: −104 kJ',
    targetReactants: [
      { id: 'C(s)', coeff: 3 },
      { id: 'H2(g)', coeff: 4 },
    ],
    targetProducts: [{ id: 'C3H8(g)', coeff: 1 }],
    targetDeltaH: -104,
    slotCount: 4,
    cards: [
      {
        id: 'l5_c1',
        code: 'DETOUR A',
        title: 'Carbon Oxidation',
        reactants: [
          { id: 'C(s)', coeff: 1 },
          { id: 'O2(g)', coeff: 1 },
        ],
        products: [{ id: 'CO2(g)', coeff: 1 }],
        deltaH: -394,
      },
      {
        id: 'l5_c2',
        code: 'DETOUR B',
        title: 'Vapor Synthesis',
        reactants: [
          { id: 'H2(g)', coeff: 2 },
          { id: 'O2(g)', coeff: 1 },
        ],
        products: [{ id: 'H2O(g)', coeff: 2 }],
        deltaH: -484,
        volatile: true,
      },
      {
        id: 'l5_c3',
        code: 'DETOUR C',
        title: 'Water Vaporization',
        reactants: [{ id: 'H2O(l)', coeff: 2 }],
        products: [{ id: 'H2O(g)', coeff: 2 }],
        deltaH: 88,
      },
      {
        id: 'l5_c4',
        code: 'DETOUR D',
        title: 'Propane Combustion',
        reactants: [
          { id: 'C3H8(g)', coeff: 1 },
          { id: 'O2(g)', coeff: 5 },
        ],
        products: [
          { id: 'CO2(g)', coeff: 3 },
          { id: 'H2O(l)', coeff: 4 },
        ],
        deltaH: -2222,
        volatile: true,
      },
    ],
    neutralizers: 2,
    glyphs: 3,
    rivalEnabled: true,
    rivalIntervalSec: 9.5,
    hint: 'Scale A ×3, B ×2, Flip C ×2 (condensing steam to liquid), and Flip D ×1 to cancel O₂, CO₂, H₂O(g), and H₂O(l).',
  },
];
