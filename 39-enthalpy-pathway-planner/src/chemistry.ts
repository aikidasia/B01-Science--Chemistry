import {
  CancelledSpecies,
  LevelDef,
  NetTally,
  PlacedCard,
  ReactionCardDef,
  SpeciesTerm,
} from './types';

export interface ScaledReaction {
  reactants: SpeciesTerm[];
  products: SpeciesTerm[];
  deltaH: number;
}

export function getScaledReaction(
  def: ReactionCardDef,
  placed: Pick<PlacedCard, 'flipped' | 'multiplier'>
): ScaledReaction {
  const baseR = placed.flipped ? def.products : def.reactants;
  const baseP = placed.flipped ? def.reactants : def.products;
  const sign = placed.flipped ? -1 : 1;

  return {
    reactants: baseR.map((t) => ({ id: t.id, coeff: t.coeff * placed.multiplier })),
    products: baseP.map((t) => ({ id: t.id, coeff: t.coeff * placed.multiplier })),
    deltaH: def.deltaH * sign * placed.multiplier,
  };
}

function mapsEqual(a: Map<string, number>, b: Map<string, number>): boolean {
  if (a.size !== b.size) return false;
  for (const [k, v] of a.entries()) {
    if (b.get(k) !== v) return false;
  }
  return true;
}

export function computeNetTally(
  level: LevelDef,
  placedCards: PlacedCard[]
): NetTally {
  const left = new Map<string, number>();
  const right = new Map<string, number>();
  const order: string[] = [];

  const track = (id: string) => {
    if (!order.includes(id)) order.push(id);
  };

  let netDeltaH = 0;

  for (const placed of placedCards) {
    // Sabotaged cards are temporarily disrupted and don't cleanly contribute until cleared
    if (placed.sabotaged) continue;
    const def = level.cards.find((c) => c.id === placed.cardId);
    if (!def) continue;

    const scaled = getScaledReaction(def, placed);
    netDeltaH += scaled.deltaH;

    for (const r of scaled.reactants) {
      track(r.id);
      left.set(r.id, (left.get(r.id) ?? 0) + r.coeff);
    }
    for (const p of scaled.products) {
      track(p.id);
      right.set(p.id, (right.get(p.id) ?? 0) + p.coeff);
    }
  }

  const netReactants: SpeciesTerm[] = [];
  const netProducts: SpeciesTerm[] = [];
  const cancelled: CancelledSpecies[] = [];
  let totalCancelledMoles = 0;

  for (const id of order) {
    const l = left.get(id) ?? 0;
    const r = right.get(id) ?? 0;
    const cancelAmt = Math.min(l, r);
    if (cancelAmt > 0) {
      cancelled.push({ id, amount: cancelAmt });
      totalCancelledMoles += cancelAmt;
    }
    if (l > r) {
      netReactants.push({ id, coeff: l - r });
    } else if (r > l) {
      netProducts.push({ id, coeff: r - l });
    }
  }

  const targetLeft = new Map<string, number>();
  for (const t of level.targetReactants) targetLeft.set(t.id, t.coeff);
  const targetRight = new Map<string, number>();
  for (const t of level.targetProducts) targetRight.set(t.id, t.coeff);

  const actualLeft = new Map<string, number>();
  for (const t of netReactants) actualLeft.set(t.id, t.coeff);
  const actualRight = new Map<string, number>();
  for (const t of netProducts) actualRight.set(t.id, t.coeff);

  const hasUnsabotaged = placedCards.some((p) => !p.sabotaged);
  const matchesTarget =
    hasUnsabotaged &&
    mapsEqual(actualLeft, targetLeft) &&
    mapsEqual(actualRight, targetRight) &&
    netDeltaH === level.targetDeltaH;

  return {
    reactants: netReactants,
    products: netProducts,
    cancelled,
    totalCancelledMoles,
    netDeltaH,
    matchesTarget,
  };
}
