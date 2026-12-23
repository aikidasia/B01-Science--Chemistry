import {
  BeakerState,
  CustomerOrder,
  OrderTargetState,
  SoluteDef,
  SoluteId,
  UpgradeDef,
  UpgradeState,
} from './types';

export const GRAPH_MAX_TEMP = 100;
export const GRAPH_MAX_GRAMS = 200;

export const SOLUTES: Record<SoluteId, SoluteDef> = {
  sucrose: {
    id: 'sucrose',
    name: 'Rock Sugar',
    formula: 'C₁₂H₂₂O₁₁',
    shortName: 'Sugar',
    colorHex: '#ffb84d',
    colorInt: 0xffb84d,
    jarFrame: 0,
    // Starts high (75g at 0°C) and rises steeply to 195g at 100°C
    curveFn: (t: number) => 75 + 0.65 * t + 0.0055 * t * t,
  },
  kno3: {
    id: 'kno3',
    name: 'Starlight Salt',
    formula: 'KNO₃',
    shortName: 'KNO₃',
    colorHex: '#6ce5ff',
    colorInt: 0x6ce5ff,
    jarFrame: 1,
    // Classic steep KNO3 curve: 14g at 0°C -> 199g at 100°C
    curveFn: (t: number) => 14 + 0.35 * t + 0.015 * t * t,
  },
  nacl: {
    id: 'nacl',
    name: 'Sea Salt',
    formula: 'NaCl',
    shortName: 'NaCl',
    colorHex: '#ff9080',
    colorInt: 0xff9080,
    jarFrame: 2,
    // Classic nearly-flat NaCl curve: 35g at 0°C -> 40g at 100°C
    curveFn: (t: number) => 35 + 0.05 * t,
  },
};

export const SOLUTE_LIST: SoluteDef[] = [
  SOLUTES.sucrose,
  SOLUTES.kno3,
  SOLUTES.nacl,
];

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'autoStirrer',
    name: 'Auto-Stirrer Paddle',
    cost: 60,
    description: 'Brass paddles stir your beakers hands-free for fast, smooth dissolving.',
    badge: 'AUTO',
  },
  {
    id: 'precisionBurner',
    name: 'Precision Brass Burner',
    cost: 80,
    description: 'Faster heating & ultra-steady Slow Cool for effortless rock candy.',
    badge: 'TEMP+',
  },
  {
    id: 'secondStation',
    name: 'Second Brew Station',
    cost: 110,
    description: 'Adds a 2nd beaker so you can slow-cool candy while brewing tonics.',
    badge: '2× LAB',
  },
  {
    id: 'polishCloth',
    name: 'Crystal Polish Cloth',
    cost: 70,
    description: '1-tap instant spill cleanup and +20% bonus tips from VIP critics.',
    badge: 'VIP+',
  },
];

export function getSolubility(soluteId: SoluteId, tempC: number): number {
  const clamped = Math.max(0, Math.min(GRAPH_MAX_TEMP, tempC));
  return SOLUTES[soluteId].curveFn(clamped);
}

export function createBeaker(id: number): BeakerState {
  return {
    id,
    soluteId: null,
    tempC: 25,
    addedGrams: 0,
    dissolvedGrams: 0,
    precipitateGrams: 0,
    state: 'empty',
    stirVelocity: 0,
    equilibriumTimer: 0,
    equilibriumActive: false,
    justHitEquilibrium: false,
    justCrashed: false,
    crashFlashTimer: 0,
    thermalMode: 'idle',
  };
}

export function resetBeaker(beaker: BeakerState): void {
  beaker.soluteId = null;
  beaker.tempC = 25;
  beaker.addedGrams = 0;
  beaker.dissolvedGrams = 0;
  beaker.precipitateGrams = 0;
  beaker.state = 'empty';
  beaker.stirVelocity = 0;
  beaker.equilibriumTimer = 0;
  beaker.equilibriumActive = false;
  beaker.justHitEquilibrium = false;
  beaker.justCrashed = false;
  beaker.crashFlashTimer = 0;
  beaker.thermalMode = 'idle';
}

export function scoopSolute(
  beaker: BeakerState,
  soluteId: SoluteId,
  grams: number
): { switchedSolute: boolean; crashed: boolean } {
  let switchedSolute = false;
  let crashed = false;

  if (beaker.soluteId !== soluteId) {
    // Switching solutes rinses the beaker fresh at current temp
    beaker.soluteId = soluteId;
    beaker.addedGrams = 0;
    beaker.dissolvedGrams = 0;
    beaker.precipitateGrams = 0;
    beaker.state = 'empty';
    beaker.equilibriumActive = false;
    beaker.equilibriumTimer = 0;
    switchedSolute = true;
  }

  // Seeding a supersaturated solution with solid crystals triggers immediate crystallization crash!
  if (beaker.state === 'supersaturated') {
    const sat = getSolubility(soluteId, beaker.tempC);
    beaker.addedGrams = Math.min(GRAPH_MAX_GRAMS, beaker.addedGrams + grams);
    beaker.dissolvedGrams = Math.min(beaker.addedGrams, sat);
    beaker.precipitateGrams = Math.max(0, beaker.addedGrams - beaker.dissolvedGrams);
    beaker.state = 'crashed';
    beaker.justCrashed = true;
    beaker.crashFlashTimer = 1.1;
    beaker.equilibriumActive = false;
    crashed = true;
    return { switchedSolute, crashed };
  }

  beaker.addedGrams = Math.min(GRAPH_MAX_GRAMS, beaker.addedGrams + grams);
  // Instant partial dissolve so player sees immediate feedback on the curve
  const sat = getSolubility(soluteId, beaker.tempC);
  const immediateTarget = Math.min(beaker.addedGrams, sat);
  if (beaker.dissolvedGrams < immediateTarget) {
    beaker.dissolvedGrams = Math.min(
      immediateTarget,
      beaker.dissolvedGrams + grams * 0.55
    );
  }
  beaker.precipitateGrams = Math.max(0, beaker.addedGrams - beaker.dissolvedGrams);
  return { switchedSolute, crashed };
}

export function triggerManualStir(beaker: BeakerState): { crashed: boolean } {
  beaker.stirVelocity = Math.min(1, beaker.stirVelocity + 0.75);
  // Vigorous stirring of a supersaturated solution can disturb & crash it if significantly above curve
  if (beaker.soluteId && beaker.state === 'supersaturated') {
    const sat = getSolubility(beaker.soluteId, beaker.tempC);
    if (beaker.dissolvedGrams > sat + 10) {
      beaker.dissolvedGrams = sat;
      beaker.precipitateGrams = Math.max(0, beaker.addedGrams - beaker.dissolvedGrams);
      beaker.state = 'crashed';
      beaker.justCrashed = true;
      beaker.crashFlashTimer = 1.1;
      beaker.equilibriumActive = false;
      return { crashed: true };
    }
  }
  return { crashed: false };
}

export function stepBeaker(
  beaker: BeakerState,
  dt: number,
  upgrades: UpgradeState
): void {
  beaker.justHitEquilibrium = false;
  beaker.justCrashed = false;

  if (beaker.crashFlashTimer > 0) {
    beaker.crashFlashTimer = Math.max(0, beaker.crashFlashTimer - dt);
  }

  // Auto-stirrer gently keeps solutions mixing without crashing supersaturated ones!
  if (upgrades.autoStirrer && beaker.soluteId && beaker.state !== 'supersaturated') {
    beaker.stirVelocity = Math.max(beaker.stirVelocity, 0.52);
  } else {
    beaker.stirVelocity = Math.max(0, beaker.stirVelocity - dt * 0.65);
  }

  // Temperature update based on thermalMode
  const heatRate = upgrades.precisionBurner ? 26 : 19;
  const slowCoolRate = upgrades.precisionBurner ? 11 : 9.5;
  const fastCoolRate = upgrades.precisionBurner ? 34 : 28;

  if (beaker.thermalMode === 'heat') {
    beaker.tempC = Math.min(GRAPH_MAX_TEMP, beaker.tempC + heatRate * dt);
  } else if (beaker.thermalMode === 'slow_cool') {
    beaker.tempC = Math.max(0, beaker.tempC - slowCoolRate * dt);
  } else if (beaker.thermalMode === 'fast_cool') {
    beaker.tempC = Math.max(0, beaker.tempC - fastCoolRate * dt);
  }

  if (!beaker.soluteId || beaker.addedGrams <= 0.1) {
    beaker.dissolvedGrams = 0;
    beaker.precipitateGrams = 0;
    beaker.state = 'empty';
    beaker.equilibriumActive = false;
    beaker.equilibriumTimer = 0;
    return;
  }

  const sat = getSolubility(beaker.soluteId, beaker.tempC);
  const prevEq = beaker.equilibriumActive;

  // Dissolution when below saturation curve
  if (beaker.dissolvedGrams < Math.min(beaker.addedGrams, sat)) {
    const dissolveSpeed = 18 + beaker.stirVelocity * 52 + (beaker.tempC * 0.25);
    beaker.dissolvedGrams = Math.min(
      Math.min(beaker.addedGrams, sat),
      beaker.dissolvedGrams + dissolveSpeed * dt
    );
  }

  // Check if dissolvedGrams is now ABOVE the solubility curve (cooling down a hot dissolved solution)
  const excessAboveCurve = beaker.dissolvedGrams - sat;
  if (excessAboveCurve > 4.5) {
    // If cooling fast OR if there are already undissolved seed crystals present, it crashes to saturation!
    const hasSeedCrystals = beaker.precipitateGrams > 3.5;
    if (beaker.thermalMode === 'fast_cool' || hasSeedCrystals) {
      if (beaker.state === 'supersaturated' || excessAboveCurve > 9) {
        beaker.justCrashed = true;
        beaker.crashFlashTimer = 1.0;
      }
      beaker.dissolvedGrams = Math.max(sat, beaker.dissolvedGrams - 110 * dt);
      beaker.precipitateGrams = Math.max(0, beaker.addedGrams - beaker.dissolvedGrams);
      beaker.state = beaker.crashFlashTimer > 0.25 ? 'crashed' : 'saturated';
      beaker.equilibriumActive = false;
      return;
    }

    // Careful slow cooling with no seed crystals => delicate SUPERSATURATED rock candy!
    beaker.precipitateGrams = Math.max(0, beaker.addedGrams - beaker.dissolvedGrams);
    beaker.state = 'supersaturated';
    beaker.equilibriumTimer += dt;
    beaker.equilibriumActive = true;
    if (!prevEq) {
      beaker.justHitEquilibrium = true;
    }
    return;
  }

  // Otherwise at or below the curve
  beaker.precipitateGrams = Math.max(0, beaker.addedGrams - beaker.dissolvedGrams);

  // Within ±5g of saturation curve (or has precipitate sitting at equilibrium on curve)
  const nearCurve = Math.abs(beaker.dissolvedGrams - sat) <= 5.5;
  if (nearCurve && (beaker.addedGrams >= sat - 5.5)) {
    beaker.state = beaker.crashFlashTimer > 0.35 ? 'crashed' : 'saturated';
    beaker.equilibriumTimer += dt;
    beaker.equilibriumActive = beaker.state === 'saturated';
    if (beaker.equilibriumActive && !prevEq) {
      beaker.justHitEquilibrium = true;
    }
  } else {
    beaker.state = 'unsaturated';
    beaker.equilibriumTimer = 0;
    beaker.equilibriumActive = false;
  }
}

export interface ServeEvaluation {
  accepted: boolean;
  grade: 'perfect' | 'good' | 'fail';
  payout: number;
  feedback: string;
}

export function evaluateOrder(
  beaker: BeakerState,
  order: CustomerOrder,
  isVip: boolean,
  upgrades: UpgradeState
): ServeEvaluation {
  if (!beaker.soluteId || beaker.state === 'empty') {
    return {
      accepted: false,
      grade: 'fail',
      payout: 0,
      feedback: 'Beaker is empty!',
    };
  }

  if (beaker.soluteId !== order.soluteId) {
    return {
      accepted: false,
      grade: 'fail',
      payout: 0,
      feedback: `Wanted ${SOLUTES[order.soluteId].name}, not ${SOLUTES[beaker.soluteId].name}!`,
    };
  }

  const tempDiff = Math.abs(beaker.tempC - order.targetTempC);
  const stateMatch =
    beaker.state === order.targetState ||
    (order.targetState === 'saturated' && beaker.state === 'crashed');

  if (!stateMatch) {
    const labelMap: Record<string, string> = {
      unsaturated: 'Unsaturated (below curve)',
      saturated: 'Saturated (on curve)',
      supersaturated: 'Supersaturated (above curve)',
    };
    return {
      accepted: false,
      grade: 'fail',
      payout: 0,
      feedback: `Needs ${labelMap[order.targetState]}!`,
    };
  }

  if (tempDiff > order.tempToleranceC + 4) {
    const dir = beaker.tempC < order.targetTempC ? 'too cold' : 'too hot';
    return {
      accepted: false,
      grade: 'fail',
      payout: 0,
      feedback: `Drink is ${dir} (${Math.round(beaker.tempC)}°C vs ${order.targetTempC}°C)!`,
    };
  }

  const vipMult = isVip && upgrades.polishCloth ? 1.2 : 1.0;
  if (tempDiff <= order.tempToleranceC * 0.6) {
    const payout = Math.round((order.basePay + order.tipBonus) * vipMult);
    return {
      accepted: true,
      grade: 'perfect',
      payout,
      feedback: isVip ? 'VIP Exquisite! Huge Tip!' : 'Perfect Equilibrium!',
    };
  }

  const payout = Math.round((order.basePay + Math.round(order.tipBonus * 0.45)) * vipMult);
  return {
    accepted: true,
    grade: 'good',
    payout,
    feedback: 'Delicious Brew!',
  };
}

let orderSeq = 1;

const REGULAR_NAMES = ['Pip', 'Clara', 'Milo', 'Nora', 'Bram', 'Hazel'];
const VIP_NAMES = ['Lord Alistair', 'Duchess Celeste', 'Baroness Opal', 'Critic Aurelius'];

export function generateCustomerOrder(
  shift: number,
  isVip: boolean,
  excludeFrames: number[] = [],
  excludeNames: string[] = []
): {
  customerName: string;
  portraitFrame: number;
  order: CustomerOrder;
  maxPatienceSec: number;
} {
  const id = `ord_${orderSeq++}`;
  const framePool = isVip ? [2, 3] : [0, 1];
  const availFrames = framePool.filter((f) => !excludeFrames.includes(f));
  const pickFramePool = availFrames.length > 0 ? availFrames : framePool;
  const portraitFrame = pickFramePool[Math.floor(Math.random() * pickFramePool.length)];

  const namePool = isVip ? VIP_NAMES : REGULAR_NAMES;
  const availNames = namePool.filter((n) => !excludeNames.includes(n));
  const pickNamePool = availNames.length > 0 ? availNames : namePool;
  const customerName = pickNamePool[Math.floor(Math.random() * pickNamePool.length)];

  // Progression: Shift 1 introduces Unsaturated & Saturated first, then Supersaturated for VIPs / later orders
  const roll = Math.random();
  let targetState: OrderTargetState = 'unsaturated';
  let soluteId: SoluteId = 'sucrose';
  let targetTempC = 50;
  let drinkName = 'Honey Tonic';

  if (isVip) {
    if (shift >= 2 || roll > 0.35) {
      targetState = 'supersaturated';
      soluteId = Math.random() < 0.55 ? 'sucrose' : 'kno3';
      targetTempC = soluteId === 'sucrose' ? 25 : 30;
      drinkName =
        soluteId === 'sucrose'
          ? 'Supersat Rock Candy'
          : 'Starlight Crystal Stick';
    } else {
      targetState = 'saturated';
      soluteId = Math.random() < 0.5 ? 'kno3' : 'sucrose';
      targetTempC = 65;
      drinkName =
        soluteId === 'kno3'
          ? 'Saturated Starlight Brew'
          : 'Crystal Sugar Infusion';
    }
  } else {
    if (roll < 0.42) {
      targetState = 'unsaturated';
      const choices: SoluteId[] = ['kno3', 'sucrose', 'nacl'];
      soluteId = choices[Math.floor(Math.random() * choices.length)];
      targetTempC = soluteId === 'nacl' ? 35 : (Math.random() < 0.5 ? 60 : 40);
      drinkName =
        soluteId === 'kno3'
          ? 'Smooth Starlight Tonic'
          : soluteId === 'sucrose'
          ? 'Clear Amber Tea'
          : 'Iced Sea Salt Spritz';
    } else if (roll < 0.82 || shift === 1) {
      targetState = 'saturated';
      const choices: SoluteId[] = ['nacl', 'sucrose', 'kno3'];
      soluteId = choices[Math.floor(Math.random() * choices.length)];
      targetTempC = soluteId === 'nacl' ? 50 : (Math.random() < 0.5 ? 55 : 70);
      drinkName =
        soluteId === 'nacl'
          ? 'Saturated Brine Elixir'
          : soluteId === 'sucrose'
          ? 'Saturated Sugar Syrup'
          : 'Starlight Geode Tea';
    } else {
      targetState = 'supersaturated';
      soluteId = Math.random() < 0.5 ? 'sucrose' : 'kno3';
      targetTempC = 25;
      drinkName =
        soluteId === 'sucrose' ? 'Rock Candy Skewers' : 'Frost Starlight Candy';
    }
  }

  const basePay =
    targetState === 'supersaturated' ? 42 : targetState === 'saturated' ? 26 : 18;
  const tipBonus = isVip ? 28 : 10;
  const tempToleranceC = isVip ? 8 : 11;
  // Generous patience so players can read the curve thoughtfully, tighter for VIPs
  const maxPatienceSec = isVip
    ? Math.max(36, 52 - shift * 2)
    : Math.max(44, 62 - shift * 2);

  return {
    customerName,
    portraitFrame,
    maxPatienceSec,
    order: {
      id,
      drinkName,
      soluteId,
      targetState,
      targetTempC,
      tempToleranceC,
      basePay,
      tipBonus,
    },
  };
}
