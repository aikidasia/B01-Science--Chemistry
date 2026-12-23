import type { MolarityChoice, ShipmentConfig, ShipmentResult } from './types';

export const DROP_VOLUME_ML = 0.05; // Standard analytical burette drop (0.05 mL)
export const MAX_BURETTE_ML = 50.0;

function makeShipment(
  id: number,
  code: string,
  acidFormula: string,
  acidName: string,
  acidType: 'strong' | 'weak',
  acidVolumeMl: number,
  baseMolarity: number,
  trueMolarity: number,
  draftFrequency: number,
  hint: string,
  pKa?: number
): ShipmentConfig {
  const equivalenceMl = Number(((trueMolarity * acidVolumeMl) / baseMolarity).toFixed(3));
  return {
    id,
    code,
    acidFormula,
    acidName,
    acidType,
    pKa,
    acidVolumeMl,
    baseMolarity,
    trueMolarity,
    equivalenceMl,
    draftFrequency,
    hint,
  };
}

export const SHIPMENTS: ShipmentConfig[] = [
  makeShipment(
    0,
    'SHIP-A01',
    'HCl',
    'Hydrochloric Acid',
    'strong',
    25.0,
    0.100,
    0.080,
    0.15,
    'Strong acid — watch for the sharp pH jump and warm tip glow near equivalence.'
  ),
  makeShipment(
    1,
    'SHIP-B02',
    'HNO₃',
    'Nitric Acid',
    'strong',
    25.0,
    0.100,
    0.112,
    0.35,
    'Higher concentration — use Fast Stream early, then switch to +1 Drop as pink swirls linger.'
  ),
  makeShipment(
    2,
    'SHIP-C03',
    'HBr',
    'Hydrobromic Acid',
    'strong',
    20.0,
    0.100,
    0.075,
    0.55,
    'Smaller 20.0 mL sample — equivalence arrives sooner than you think!'
  ),
  makeShipment(
    3,
    'SHIP-D04',
    'CH₃COOH',
    'Acetic Acid',
    'weak',
    25.0,
    0.100,
    0.092,
    0.7,
    'Weak acid buffer curve — pH rises gradually before a slightly basic equivalence (~8.7).',
    4.76
  ),
  makeShipment(
    4,
    'SHIP-E05',
    'HCl',
    'Industrial HCl',
    'strong',
    25.0,
    0.125,
    0.145,
    0.85,
    'Concentrated 0.125 M NaOH titrant — stray lab drafts are more frequent here.'
  ),
  makeShipment(
    5,
    'SHIP-F06',
    'HCOOH',
    'Formic Acid',
    'weak',
    20.0,
    0.100,
    0.128,
    1.0,
    'Final certification: weak acid with brisk drafts. Steady the balance and nail the pale pink!',
    3.75
  ),
];

export function getShipment(index: number): ShipmentConfig {
  if (index < SHIPMENTS.length) {
    return SHIPMENTS[index];
  }
  // Procedural endless certification shipments after completing the 6 core ones
  const seed = index * 137 + 29;
  const pseudo = (n: number) => {
    const x = Math.sin(seed + n * 43.17) * 10000;
    return x - Math.floor(x);
  };
  const isWeak = index % 2 === 1;
  const acidVolumeMl = pseudo(1) > 0.5 ? 25.0 : 20.0;
  const baseMolarity = pseudo(2) > 0.65 ? 0.125 : 0.100;
  // Choose clean 3-decimal molarity keeping V_eq between 12 mL and 34 mL
  const targetEq = 14 + Math.floor(pseudo(3) * 18); // 14..31 mL
  const rawM = (targetEq * baseMolarity) / acidVolumeMl;
  const trueMolarity = Number((Math.round(rawM * 250) / 250).toFixed(3));
  const code = `SHIP-X${String(index + 1).padStart(2, '0')}`;
  return makeShipment(
    index,
    code,
    isWeak ? 'CH₃COOH' : 'HCl',
    isWeak ? 'Mystery Weak Acid' : 'Mystery Strong Acid',
    isWeak ? 'weak' : 'strong',
    acidVolumeMl,
    baseMolarity,
    trueMolarity,
    Math.min(1.15, 0.7 + (index - 5) * 0.08),
    isWeak
      ? 'Endless weak acid assay — watch the buffer shoulder and tip glow.'
      : 'Endless strong acid assay — precision drops earn 3 stars.',
    isWeak ? 4.76 : undefined
  );
}

/**
 * Exact continuous pH calculation for strong or weak monoprotic acid
 * titrated with strong base (NaOH).
 */
export function computePh(shipment: ShipmentConfig, vBaseMl: number): number {
  const Kw = 1e-14;
  const Va = shipment.acidVolumeMl;
  const Vb = Math.max(0, vBaseMl);
  const Vtot = Va + Vb;
  const Ca = (shipment.trueMolarity * Va) / Vtot;
  const Cb = (shipment.baseMolarity * Vb) / Vtot;

  if (shipment.acidType === 'strong') {
    // Charge balance: [H+] + Cb = [OH-] + Ca => [H+]^2 - (Ca - Cb)[H+] - Kw = 0
    const delta = Ca - Cb;
    const hPlus = 0.5 * (delta + Math.sqrt(delta * delta + 4 * Kw));
    return clampPh(-Math.log10(Math.max(hPlus, 1e-15)));
  }

  // Weak monoprotic acid exact charge balance via log-[H+] bisection:
  // f(H) = H + Cb - Kw/H - Ca * Ka / (H + Ka) = 0
  const Ka = Math.pow(10, -(shipment.pKa ?? 4.76));
  let lo = 0.0; // pH 0 => H = 1
  let hi = 14.0; // pH 14 => H = 1e-14
  for (let i = 0; i < 36; i++) {
    const mid = 0.5 * (lo + hi);
    const H = Math.pow(10, -mid);
    const f = H + Cb - Kw / H - (Ca * Ka) / (H + Ka);
    // f decreases monotonically as pH increases (H decreases)
    if (f > 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return clampPh(0.5 * (lo + hi));
}

function clampPh(ph: number): number {
  return Math.max(0, Math.min(14, ph));
}

export interface IndicatorVisual {
  r: number;
  g: number;
  b: number;
  alpha: number;
  label: string;
  state: 'clear' | 'faint' | 'endpoint' | 'overshot';
}

/**
 * Computes phenolphthalein liquid color based on pH and volume relative to V_eq.
 * - Crystal clear below pH 8.0
 * - Exact pale-pink blush right around equivalence (within ~1.5 drops / pH 8.0–9.6)
 * - Bright vivid magenta when overshot by >= 2 drops (+0.10 mL) past equivalence
 */
export function computeIndicatorColor(
  shipment: ShipmentConfig,
  vBaseMl: number,
  ph: number,
  transientPink = 0
): IndicatorVisual {
  const diffMl = vBaseMl - shipment.equivalenceMl;
  const dropsPast = diffMl / DROP_VOLUME_ML;

  // Base crystal clear water tint
  const clearR = 224;
  const clearG = 242;
  const clearB = 254;
  const clearA = 0.24;

  // Pale-pink equivalence blush
  const paleR = 249;
  const paleG = 168;
  const paleB = 212;
  const paleA = 0.52;

  // Vivid bright magenta overshoot
  const magR = 225;
  const magG = 29;
  const magB = 116;
  const magA = 0.82;

  if (dropsPast >= 1.8 || ph >= 10.35) {
    // Overshot by >= 2 drops -> bright magenta
    const t = Math.min(1, Math.max(0, (dropsPast - 1.5) / 2.0));
    return {
      r: Math.round(paleR + (magR - paleR) * (0.65 + 0.35 * t)),
      g: Math.round(paleG + (magG - paleG) * (0.65 + 0.35 * t)),
      b: Math.round(paleB + (magB - paleB) * (0.65 + 0.35 * t)),
      alpha: paleA + (magA - paleA) * (0.65 + 0.35 * t),
      label: 'BRIGHT MAGENTA (OVERSHOT)',
      state: 'overshot',
    };
  }

  if (dropsPast >= -1.2 && dropsPast < 1.8 && ph >= 6.8) {
    // Equivalence pale-pink window!
    const t = Math.min(1, Math.max(0, (dropsPast + 1.2) / 2.2));
    return {
      r: Math.round(clearR + (paleR - clearR) * (0.45 + 0.55 * t)),
      g: Math.round(clearG + (paleG - clearG) * (0.45 + 0.55 * t)),
      b: Math.round(clearB + (paleB - clearB) * (0.45 + 0.55 * t)),
      alpha: clearA + (paleA - clearA) * (0.45 + 0.55 * t),
      label: 'PALE PINK ENDPOINT',
      state: 'endpoint',
    };
  }

  // Before equivalence: clear with optional transient pink swirl blush
  const flash = Math.min(0.65, Math.max(0, transientPink));
  if (flash > 0.04) {
    return {
      r: Math.round(clearR + (paleR - clearR) * flash),
      g: Math.round(clearG + (paleG - clearG) * flash),
      b: Math.round(clearB + (paleB - clearB) * flash),
      alpha: clearA + (paleA - clearA) * flash * 0.8,
      label: 'FAINT PINK SWIRL',
      state: 'faint',
    };
  }

  return {
    r: clearR,
    g: clearG,
    b: clearB,
    alpha: clearA,
    label: 'COLORLESS (ACIDIC)',
    state: 'clear',
  };
}

/**
 * Generates 4 plausible molarity options for the student to calculate
 * M_a = (M_b * V_b) / V_a using their measured V_b.
 */
export function buildMolarityChoices(
  shipment: ShipmentConfig,
  measuredVolumeMl: number
): MolarityChoice[] {
  const safeVb = Math.max(0.05, measuredVolumeMl);
  const exactMa = (shipment.baseMolarity * safeVb) / shipment.acidVolumeMl;
  const roundedExact = Number(exactMa.toFixed(4));

  const candidates = new Set<number>([roundedExact]);
  const distractors = [
    // Common mistake 1: inverted ratio (M_b * V_a) / V_b
    (shipment.baseMolarity * shipment.acidVolumeMl) / safeVb,
    // Common mistake 2: off by ~18%
    exactMa * 1.18,
    // Common mistake 3: off by ~16% lower
    exactMa * 0.84,
    // Common mistake 4: half/double factor
    exactMa * 0.5,
    exactMa * 1.35,
  ];

  for (const d of distractors) {
    if (candidates.size >= 4) break;
    const r = Number(Math.max(0.005, Math.min(0.45, d)).toFixed(4));
    if (Math.abs(r - roundedExact) >= 0.004) {
      candidates.add(r);
    }
  }

  while (candidates.size < 4) {
    const r = Number((roundedExact + 0.015 * candidates.size).toFixed(4));
    candidates.add(r);
  }

  const list: MolarityChoice[] = Array.from(candidates).map((val) => ({
    value: val,
    label: `${val.toFixed(3)} M`,
    isCorrect: Math.abs(val - roundedExact) < 1e-6,
  }));

  // Deterministic shuffle based on shipment id + volume
  const seed = Math.round(safeVb * 100) + shipment.id * 31;
  list.sort((a, b) => {
    const ha = Math.sin(a.value * 9173 + seed) * 1000;
    const hb = Math.sin(b.value * 9173 + seed) * 1000;
    return ha - hb;
  });

  return list;
}

export function evaluateShipment(
  shipment: ShipmentConfig,
  measuredVolumeMl: number,
  selectedMolarity: number,
  calculationCorrect: boolean
): ShipmentResult {
  const diffMl = measuredVolumeMl - shipment.equivalenceMl;
  const dropError = diffMl / DROP_VOLUME_ML;
  const absDropError = Math.abs(dropError);
  const overshotMagenta = dropError >= 1.8;
  const measuredMolarity = (shipment.baseMolarity * measuredVolumeMl) / shipment.acidVolumeMl;

  let stars: 1 | 2 | 3 = 1;
  let verdictTitle = 'Endpoint Off Target';
  let verdictDetail = '';

  if (!overshotMagenta && absDropError <= 1.5 && calculationCorrect) {
    stars = 3;
    verdictTitle = 'Crystal Pale-Pink Equivalence!';
    verdictDetail =
      absDropError < 0.35
        ? 'Pinpoint drop accuracy — textbook analytical chemistry!'
        : `Within ${absDropError.toFixed(1)} drops of exact equivalence.`;
  } else if (!overshotMagenta && absDropError <= 3.5) {
    stars = 2;
    verdictTitle = calculationCorrect ? 'Close Endpoint' : 'Good Titration, Check Math';
    verdictDetail = calculationCorrect
      ? `Stopped ${Math.abs(dropError).toFixed(1)} drops ${dropError >= 0 ? 'past' : 'before'} equivalence.`
      : `Great drop control, but M_a = (M_b × V_b) / V_a gave ${measuredMolarity.toFixed(3)} M.`;
  } else if (overshotMagenta && absDropError <= 3.2 && calculationCorrect) {
    stars = 2;
    verdictTitle = 'Slightly Overshot (Magenta)';
    verdictDetail = `Overshot by ${dropError.toFixed(1)} drops — phenolphthalein turned bright magenta.`;
  } else {
    stars = 1;
    verdictTitle = overshotMagenta ? 'Overshot — Bright Magenta!' : 'Stopped Too Early';
    verdictDetail = overshotMagenta
      ? `Overshot by ${dropError.toFixed(1)} drops. Switch to +1 Drop when the tip glows amber.`
      : `Stopped ${Math.abs(dropError).toFixed(1)} drops short of the equivalence point.`;
  }

  const accuracyPoints = Math.max(100, Math.round(900 - absDropError * 110));
  const calcBonus = calculationCorrect ? 250 : 0;
  const starBonus = stars === 3 ? 350 : stars === 2 ? 150 : 0;
  const pointsEarned = accuracyPoints + calcBonus + starBonus;

  return {
    shipment,
    measuredVolumeMl,
    equivalenceMl: shipment.equivalenceMl,
    dropError,
    absDropError,
    measuredMolarity,
    trueMolarity: shipment.trueMolarity,
    selectedMolarity,
    calculationCorrect,
    overshotMagenta,
    stars,
    pointsEarned,
    verdictTitle,
    verdictDetail,
  };
}
