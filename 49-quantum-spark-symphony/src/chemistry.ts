import { ActConfig, MetalSalt, SaltId, TrophyTier } from './types';

export const METAL_SALTS: readonly MetalSalt[] = [
  {
    id: 'Li',
    symbol: 'Li',
    name: 'Lithium',
    colorName: 'Crimson',
    wavelengthNm: 650,
    hex: '#ff2454',
    colorNum: 0xff2454,
    accentNum: 0xff809b,
    quantumJump: 'n=3 -> n=2',
    deltaEv: '1.91 eV',
    spectralLines: [671, 610, 497, 460],
    keyBind: '1',
    actUnlocked: 1,
  },
  {
    id: 'Na',
    symbol: 'Na',
    name: 'Sodium',
    colorName: 'Yellow',
    wavelengthNm: 589,
    hex: '#ffd93b',
    colorNum: 0xffd93b,
    accentNum: 0xfff2a6,
    quantumJump: '3p -> 3s',
    deltaEv: '2.11 eV',
    spectralLines: [589, 589.6, 569, 616],
    keyBind: '2',
    actUnlocked: 1,
  },
  {
    id: 'K',
    symbol: 'K',
    name: 'Potassium',
    colorName: 'Violet',
    wavelengthNm: 405,
    hex: '#b96bff',
    colorNum: 0xb96bff,
    accentNum: 0xe0bdff,
    quantumJump: 'n=5 -> n=4',
    deltaEv: '3.06 eV',
    spectralLines: [404, 405, 580, 694],
    keyBind: '3',
    actUnlocked: 1,
  },
  {
    id: 'Ca',
    symbol: 'Ca',
    name: 'Calcium',
    colorName: 'Orange-Red',
    wavelengthNm: 622,
    hex: '#ff6d28',
    colorNum: 0xff6d28,
    accentNum: 0xffb085,
    quantumJump: 'n=4 -> n=3',
    deltaEv: '1.99 eV',
    spectralLines: [622, 616, 559, 423],
    keyBind: '4',
    actUnlocked: 2,
  },
  {
    id: 'Cu',
    symbol: 'Cu',
    name: 'Copper',
    colorName: 'Emerald',
    wavelengthNm: 515,
    hex: '#14e89c',
    colorNum: 0x14e89c,
    accentNum: 0x8cffd5,
    quantumJump: 'n=4 -> n=2',
    deltaEv: '2.41 eV',
    spectralLines: [515, 510, 522, 578],
    keyBind: '5',
    actUnlocked: 1,
  },
  {
    id: 'Ba',
    symbol: 'Ba',
    name: 'Barium',
    colorName: 'Apple Green',
    wavelengthNm: 525,
    hex: '#92ff2a',
    colorNum: 0x92ff2a,
    accentNum: 0xcfff94,
    quantumJump: 'n=5 -> n=3',
    deltaEv: '2.36 eV',
    spectralLines: [524, 513, 553, 455],
    keyBind: '6',
    actUnlocked: 2,
  },
  {
    id: 'Sr',
    symbol: 'Sr',
    name: 'Strontium',
    colorName: 'Deep Red',
    wavelengthNm: 671,
    hex: '#e6002e',
    colorNum: 0xe6002e,
    accentNum: 0xff5c7a,
    quantumJump: 'n=4 -> n=2',
    deltaEv: '1.85 eV',
    spectralLines: [671, 641, 606, 461],
    keyBind: '7',
    actUnlocked: 3,
  },
];

export const SALT_MAP: Record<SaltId, MetalSalt> = METAL_SALTS.reduce(
  (acc, salt) => {
    acc[salt.id] = salt;
    return acc;
  },
  {} as Record<SaltId, MetalSalt>
);

export const FESTIVAL_ACTS: readonly ActConfig[] = [
  {
    actNumber: 1,
    title: 'ACT I: OPENING OVERTURE',
    subtitle: 'Master Li, Na, K & Cu Flame Emissions',
    salts: ['Li', 'Na', 'K', 'Cu'],
    cueCount: 10,
    baseIntervalSec: 3.1,
    travelTimeSec: 5.2,
    windChance: 0.35,
    windIntervalSec: 13.0,
    doubleShellChance: 0.0,
  },
  {
    actNumber: 2,
    title: 'ACT II: CHROMATIC CRESCENDO',
    subtitle: 'Introducing Calcium & Barium + Harbor Gusts',
    salts: ['Li', 'Na', 'K', 'Ca', 'Cu', 'Ba'],
    cueCount: 12,
    baseIntervalSec: 2.65,
    travelTimeSec: 4.6,
    windChance: 0.55,
    windIntervalSec: 10.5,
    doubleShellChance: 0.25,
  },
  {
    actNumber: 3,
    title: 'ACT III: QUANTUM GRAND FINALE',
    subtitle: 'All 7 Metal Salts • High Tempo Finale!',
    salts: ['Li', 'Na', 'K', 'Ca', 'Cu', 'Ba', 'Sr'],
    cueCount: 14,
    baseIntervalSec: 2.25,
    travelTimeSec: 4.1,
    windChance: 0.72,
    windIntervalSec: 8.5,
    doubleShellChance: 0.35,
  },
];

/**
 * Converts a visible light wavelength (380nm - 720nm) into an RGB hex number
 * for rendering authentic spectral barcode lines.
 */
export function wavelengthToColorNum(nm: number): number {
  let r = 0;
  let g = 0;
  let b = 0;

  if (nm >= 380 && nm < 440) {
    r = -(nm - 440) / (440 - 380);
    g = 0;
    b = 1;
  } else if (nm >= 440 && nm < 490) {
    r = 0;
    g = (nm - 440) / (490 - 440);
    b = 1;
  } else if (nm >= 490 && nm < 510) {
    r = 0;
    g = 1;
    b = -(nm - 510) / (510 - 490);
  } else if (nm >= 510 && nm < 580) {
    r = (nm - 510) / (580 - 510);
    g = 1;
    b = 0;
  } else if (nm >= 580 && nm < 645) {
    r = 1;
    g = -(nm - 645) / (645 - 580);
    b = 0;
  } else if (nm >= 645 && nm <= 740) {
    r = 1;
    g = 0;
    b = 0;
  }

  const ri = Math.round(Math.min(1, Math.max(0, r)) * 255);
  const gi = Math.round(Math.min(1, Math.max(0, g)) * 255);
  const bi = Math.round(Math.min(1, Math.max(0, b)) * 255);
  return (ri << 16) | (gi << 8) | bi;
}

export function computeTrophyTier(score: number, accuracy: number, completedShow: boolean): TrophyTier {
  if (completedShow && (score >= 9500 || accuracy >= 88)) {
    return 'GOLD';
  }
  if (score >= 5200 || accuracy >= 72) {
    return 'SILVER';
  }
  if (score >= 2200 || accuracy >= 50) {
    return 'BRONZE';
  }
  return 'PARTICIPANT';
}

export function trophyRankValue(tier: TrophyTier): number {
  switch (tier) {
    case 'GOLD':
      return 3;
    case 'SILVER':
      return 2;
    case 'BRONZE':
      return 1;
    default:
      return 0;
  }
}
