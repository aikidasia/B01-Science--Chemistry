import { ReactantId, ShiftConfig, StoichiometrySolution } from './types';

export const SHIFTS: ShiftConfig[] = [
  {
    shiftNumber: 1,
    title: 'Classic Molecular Sandwich',
    subtitle: 'Warm-up batch: spot which ingredient runs out first.',
    productKind: 'sandwich',
    productName: 'Sandwich',
    productPlural: 'Sandwiches',
    productFormula: 'Br₂ChTm',
    productCoeff: 1,
    unitPrice: 60,
    reactants: [
      {
        id: 'bread',
        name: 'Bread',
        formula: 'Br',
        spriteKey: 'ing_bread',
        color: '#f59e0b',
        coeff: 2,
        startStock: 8,
      },
      {
        id: 'cheese',
        name: 'Cheese',
        formula: 'Ch',
        spriteKey: 'ing_cheese',
        color: '#eab308',
        coeff: 1,
        startStock: 6,
      },
      {
        id: 'tomato',
        name: 'Tomato',
        formula: 'Tm',
        spriteKey: 'ing_tomato',
        color: '#ef4444',
        coeff: 1,
        startStock: 5,
      },
    ],
  },
  {
    shiftNumber: 2,
    title: 'Triple-Cheese Melt',
    subtitle: 'Higher stoichiometric ratio on Cheese — check Stock ÷ Coeff!',
    productKind: 'sandwich',
    productName: 'Sandwich',
    productPlural: 'Sandwiches',
    productFormula: 'Br₂Ch₃Tm',
    productCoeff: 1,
    unitPrice: 75,
    reactants: [
      {
        id: 'bread',
        name: 'Bread',
        formula: 'Br',
        spriteKey: 'ing_bread',
        color: '#f59e0b',
        coeff: 2,
        startStock: 12,
      },
      {
        id: 'cheese',
        name: 'Cheese',
        formula: 'Ch',
        spriteKey: 'ing_cheese',
        color: '#eab308',
        coeff: 3,
        startStock: 12,
      },
      {
        id: 'tomato',
        name: 'Tomato',
        formula: 'Tm',
        spriteKey: 'ing_tomato',
        color: '#ef4444',
        coeff: 1,
        startStock: 7,
      },
    ],
  },
  {
    shiftNumber: 3,
    title: 'Vita-Core Pharma Tablet',
    subtitle: 'Watch the product coefficient: each batch presses 2 Tablets!',
    productKind: 'tablet',
    productName: 'Tablet',
    productPlural: 'Tablets',
    productFormula: 'Ac₂BdCt₃',
    productCoeff: 2,
    unitPrice: 45,
    reactants: [
      {
        id: 'active',
        name: 'Active-A',
        formula: 'Ac',
        spriteKey: 'ing_active',
        color: '#06b6d4',
        coeff: 2,
        startStock: 10,
      },
      {
        id: 'binder',
        name: 'Binder-B',
        formula: 'Bd',
        spriteKey: 'ing_binder',
        color: '#f59e0b',
        coeff: 1,
        startStock: 7,
      },
      {
        id: 'coat',
        name: 'Coat-C',
        formula: 'Ct',
        spriteKey: 'ing_coat',
        color: '#fb7185',
        coeff: 3,
        startStock: 12,
      },
    ],
  },
  {
    shiftNumber: 4,
    title: 'Clubhouse Synth-Wich',
    subtitle: 'Multi-unit coefficients across every crate on the line.',
    productKind: 'sandwich',
    productName: 'Sandwich',
    productPlural: 'Sandwiches',
    productFormula: 'Br₃Ch₂Tm₂',
    productCoeff: 1,
    unitPrice: 90,
    reactants: [
      {
        id: 'bread',
        name: 'Bread',
        formula: 'Br',
        spriteKey: 'ing_bread',
        color: '#f59e0b',
        coeff: 3,
        startStock: 18,
      },
      {
        id: 'cheese',
        name: 'Cheese',
        formula: 'Ch',
        spriteKey: 'ing_cheese',
        color: '#eab308',
        coeff: 2,
        startStock: 14,
      },
      {
        id: 'tomato',
        name: 'Tomato',
        formula: 'Tm',
        spriteKey: 'ing_tomato',
        color: '#ef4444',
        coeff: 2,
        startStock: 10,
      },
    ],
  },
  {
    shiftNumber: 5,
    title: 'Rapid-Release Tri-Tab',
    subtitle: 'Each reaction batch yields 3 Pharma Tablets. Calculate carefully!',
    productKind: 'tablet',
    productName: 'Tablet',
    productPlural: 'Tablets',
    productFormula: 'Ac₃Bd₂Ct₄',
    productCoeff: 3,
    unitPrice: 40,
    reactants: [
      {
        id: 'active',
        name: 'Active-A',
        formula: 'Ac',
        spriteKey: 'ing_active',
        color: '#06b6d4',
        coeff: 3,
        startStock: 15,
      },
      {
        id: 'binder',
        name: 'Binder-B',
        formula: 'Bd',
        spriteKey: 'ing_binder',
        color: '#f59e0b',
        coeff: 2,
        startStock: 12,
      },
      {
        id: 'coat',
        name: 'Coat-C',
        formula: 'Ct',
        spriteKey: 'ing_coat',
        color: '#fb7185',
        coeff: 4,
        startStock: 16,
      },
    ],
  },
  {
    shiftNumber: 6,
    title: 'Master Synthesis Run',
    subtitle: 'Smallest crate is NOT always limiting — compare batch ratios!',
    productKind: 'tablet',
    productName: 'Tablet',
    productPlural: 'Tablets',
    productFormula: 'Ac₂Bd₃Ct₄',
    productCoeff: 2,
    unitPrice: 65,
    reactants: [
      {
        id: 'active',
        name: 'Active-A',
        formula: 'Ac',
        spriteKey: 'ing_active',
        color: '#06b6d4',
        coeff: 2,
        startStock: 10,
      },
      {
        id: 'binder',
        name: 'Binder-B',
        formula: 'Bd',
        spriteKey: 'ing_binder',
        color: '#f59e0b',
        coeff: 3,
        startStock: 12,
      },
      {
        id: 'coat',
        name: 'Coat-C',
        formula: 'Ct',
        spriteKey: 'ing_coat',
        color: '#fb7185',
        coeff: 4,
        startStock: 20,
      },
    ],
  },
];

export function computeStoichiometry(shift: ShiftConfig): StoichiometrySolution {
  const batchesByReactant = {} as Record<ReactantId, number>;
  let minBatches = Infinity;
  let limitingId: ReactantId = shift.reactants[0].id;

  for (const r of shift.reactants) {
    const batches = Math.floor(r.startStock / r.coeff);
    batchesByReactant[r.id] = batches;
    if (batches < minBatches) {
      minBatches = batches;
      limitingId = r.id;
    }
  }

  const excessByReactant = {} as Record<ReactantId, number>;
  let totalExcessUnits = 0;
  for (const r of shift.reactants) {
    const excess = r.startStock - minBatches * r.coeff;
    excessByReactant[r.id] = excess;
    totalExcessUnits += excess;
  }

  return {
    batchesByReactant,
    maxBatches: minBatches,
    limitingId,
    theoreticalYield: minBatches * shift.productCoeff,
    excessByReactant,
    totalExcessUnits,
  };
}
