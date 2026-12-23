import { AmendmentDef, AmendmentId } from './types';

export const AMENDMENTS: Record<AmendmentId, AmendmentDef> = {
  vinegar: {
    id: 'vinegar',
    name: 'Vinegar',
    delta: -1.5,
    kind: 'acid',
    colorHex: '#d9536f',
    colorNum: 0xd9536f,
    shortDesc: 'Strong Acid (-1.5 pH)',
  },
  lemon: {
    id: 'lemon',
    name: 'Lemon Juice',
    delta: -0.75,
    kind: 'acid',
    colorHex: '#f0b840',
    colorNum: 0xf0b840,
    shortDesc: 'Mild Acid (-0.75 pH)',
  },
  baking_soda: {
    id: 'baking_soda',
    name: 'Baking Soda',
    delta: 0.75,
    kind: 'base',
    colorHex: '#52b8c4',
    colorNum: 0x52b8c4,
    shortDesc: 'Mild Base (+0.75 pH)',
  },
  lime: {
    id: 'lime',
    name: 'Garden Lime',
    delta: 1.5,
    kind: 'base',
    colorHex: '#7bc950',
    colorNum: 0x7bc950,
    shortDesc: 'Strong Base (+1.5 pH)',
  },
};

export const AMENDMENT_ORDER: AmendmentId[] = ['vinegar', 'lemon', 'baking_soda', 'lime'];

interface ColorStop {
  ph: number;
  r: number;
  g: number;
  b: number;
}

// Red cabbage rainbow indicator palette:
// Deep red (pH 1) -> pink/magenta (pH 3-4) -> purple/blue-violet (pH 5-6) ->
// green/teal (pH 7) -> blue-green (pH 8-9) -> yellow-green (pH 10-11) -> violet (pH 13-14)
const PH_STOPS: ColorStop[] = [
  { ph: 1, r: 200, g: 29, b: 56 },    // Deep Crimson Red
  { ph: 3.5, r: 224, g: 72, b: 130 }, // Rose Pink / Magenta
  { ph: 5.5, r: 139, g: 92, b: 246 }, // Purple / Blue-Violet
  { ph: 7, r: 44, g: 182, b: 125 },   // Emerald Green / Teal (Neutral)
  { ph: 8.5, r: 40, g: 184, b: 200 }, // Blue-Green / Turquoise
  { ph: 10.5, r: 166, g: 214, b: 54 },// Yellow-Green
  { ph: 12.5, r: 141, g: 75, b: 201 },// Rich Violet
  { ph: 14, r: 106, g: 44, b: 168 },  // Deep Violet
];

export function clampPh(ph: number): number {
  return Math.max(1, Math.min(14, Math.round(ph * 100) / 100));
}

export function getPhRgb(ph: number): { r: number; g: number; b: number } {
  const p = clampPh(ph);
  for (let i = 0; i < PH_STOPS.length - 1; i++) {
    const a = PH_STOPS[i];
    const b = PH_STOPS[i + 1];
    if (p >= a.ph && p <= b.ph) {
      const t = (p - a.ph) / (b.ph - a.ph);
      return {
        r: Math.round(a.r + (b.r - a.r) * t),
        g: Math.round(a.g + (b.g - a.g) * t),
        b: Math.round(a.b + (b.b - a.b) * t),
      };
    }
  }
  const last = PH_STOPS[PH_STOPS.length - 1];
  return { r: last.r, g: last.g, b: last.b };
}

export function getPhColorNum(ph: number): number {
  const { r, g, b } = getPhRgb(ph);
  return (r << 16) | (g << 8) | b;
}

export function getPhColorHex(ph: number): string {
  const { r, g, b } = getPhRgb(ph);
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function getPhColorName(ph: number): string {
  if (ph < 2.5) return 'Deep Red (Very Acidic)';
  if (ph < 4.5) return 'Pink-Magenta (Acidic)';
  if (ph < 6.3) return 'Violet-Purple (Mild Acid)';
  if (ph <= 7.6) return 'Emerald Green (Neutral)';
  if (ph < 9.5) return 'Blue-Green (Mild Base)';
  if (ph < 11.5) return 'Yellow-Green (Basic)';
  return 'Deep Violet (Very Basic)';
}

export function getBandLabel(minPh: number, maxPh: number, showNumbers: boolean): string {
  const mid = (minPh + maxPh) / 2;
  let colorWord = 'Emerald Green';
  if (mid < 4.5) colorWord = 'Pink-Red';
  else if (mid < 6.1) colorWord = 'Soft Violet';
  else if (mid <= 7.6) colorWord = 'Emerald Green';
  else if (mid < 9.3) colorWord = 'Blue-Green';
  else colorWord = 'Yellow-Green';

  if (showNumbers) {
    return `${colorWord} (${minPh.toFixed(1)}–${maxPh.toFixed(1)})`;
  }
  return `${colorWord} (${minPh.toFixed(1)}–${maxPh.toFixed(1)})`;
}

export function isWithinBand(ph: number, minPh: number, maxPh: number): boolean {
  return ph >= minPh - 0.001 && ph <= maxPh + 0.001;
}

export function didOvercorrect(
  oldPh: number,
  newPh: number,
  targetMin: number,
  targetMax: number
): boolean {
  // Overshot completely across the target band (low -> high or high -> low)
  if (oldPh < targetMin && newPh > targetMax) return true;
  if (oldPh > targetMax && newPh < targetMin) return true;
  // Pushed further in the wrong direction when already outside the band
  if (oldPh < targetMin && newPh < oldPh) return true;
  if (oldPh > targetMax && newPh > oldPh) return true;
  return false;
}
