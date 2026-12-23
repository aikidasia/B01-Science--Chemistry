import type { ContaminantId, ContaminantMeta, ToolDefinition, ToolId } from './types';

export const ROUND_DURATION_SECONDS = 90;

export const CONTAMINANT_ORDER: ContaminantId[] = ['iron', 'pebbles', 'sand', 'salt'];

export const CONTAMINANTS: Record<ContaminantId, ContaminantMeta> = {
  iron: {
    id: 'iron',
    label: 'Iron Filings',
    shortLabel: 'IRON',
    color: 0x4b5563,
    hex: '#64748b',
    textHex: '#f1f5f9',
  },
  pebbles: {
    id: 'pebbles',
    label: 'Pebbles',
    shortLabel: 'PEBBLES',
    color: 0x9a7b5c,
    hex: '#a6835c',
    textHex: '#fffbeb',
  },
  sand: {
    id: 'sand',
    label: 'Fine Sand',
    shortLabel: 'SAND',
    color: 0xe6b55c,
    hex: '#e6b55c',
    textHex: '#2b180a',
  },
  salt: {
    id: 'salt',
    label: 'Salt Water',
    shortLabel: 'SALT',
    color: 0x56d4e0,
    hex: '#56d4e0',
    textHex: '#0d2930',
  },
};

export const TOOLS: ToolDefinition[] = [
  {
    id: 'magnet',
    keyNum: 1,
    label: 'MAGNET WAND',
    shortLabel: 'MAGNET',
    target: 'iron',
    textureKey: 'tool_magnet',
    actionVerb: 'Iron Pulled!',
    accentColor: 0xd94848,
    accentHex: '#ef5b5b',
  },
  {
    id: 'sieve',
    keyNum: 2,
    label: 'MESH SIEVE',
    shortLabel: 'SIEVE',
    target: 'pebbles',
    textureKey: 'tool_sieve',
    actionVerb: 'Pebbles Sifted!',
    accentColor: 0xd49b4b,
    accentHex: '#e6b15c',
  },
  {
    id: 'filter',
    keyNum: 3,
    label: 'PAPER FILTER',
    shortLabel: 'FILTER',
    target: 'sand',
    textureKey: 'tool_filter',
    actionVerb: 'Sand Filtered!',
    accentColor: 0xf2ebd9,
    accentHex: '#f7f1e1',
  },
  {
    id: 'burner',
    keyNum: 4,
    label: 'EVAP. BURNER',
    shortLabel: 'BURNER',
    target: 'salt',
    textureKey: 'tool_burner',
    actionVerb: 'Salt Crystallized!',
    accentColor: 0x45d1e8,
    accentHex: '#5ce1f6',
  },
];

export const TOOL_BY_ID: Record<ToolId, ToolDefinition> = {
  magnet: TOOLS[0],
  sieve: TOOLS[1],
  filter: TOOLS[2],
  burner: TOOLS[3],
};

export const POTION_NAMES: string[] = [
  'Moondew Brine',
  'Starlight Saline',
  'Amber Elixir Base',
  'Sunbeam Crystal',
  'Gilded Tincture',
  'Misty Quartz Draft',
  'Royal Sea Salt',
  'Lantern Dew Mix',
  'Hearthstone Brine',
  'Cobalt Salt Essence',
];

export interface SeparationCheck {
  ok: boolean;
  reason: string;
  shortTip: string;
}

/**
 * Validates the science order of separating mixtures:
 * 1. Magnet Wand -> removes Iron Filings (must come before sieve/filter/burner if iron is present)
 * 2. Mesh Sieve  -> removes Pebbles (must come before filter/burner if pebbles are present)
 * 3. Paper Filter -> removes Fine Sand (must come before burner if sand is present)
 * 4. Evaporation Burner -> evaporates water to leave pure Salt Crystals (last step!)
 */
export function evaluateSeparation(
  remaining: ContaminantId[],
  toolId: ToolId,
  burnerHeat: number
): SeparationCheck {
  const hasIron = remaining.includes('iron');
  const hasPebbles = remaining.includes('pebbles');
  const hasSand = remaining.includes('sand');
  const hasSalt = remaining.includes('salt');

  if (toolId === 'magnet') {
    if (!hasIron) {
      return {
        ok: false,
        reason: 'No iron filings in this jar!',
        shortTip: 'NO IRON!',
      };
    }
    return { ok: true, reason: 'Iron filings extracted cleanly!', shortTip: 'IRON REMOVED!' };
  }

  if (toolId === 'sieve') {
    if (!hasPebbles) {
      return {
        ok: false,
        reason: 'No pebbles to sift here!',
        shortTip: 'NO PEBBLES!',
      };
    }
    if (hasIron) {
      return {
        ok: false,
        reason: 'Iron filings clung to the brass mesh! Use Magnet first!',
        shortTip: 'MAGNET FIRST!',
      };
    }
    return { ok: true, reason: 'Coarse pebbles sifted out!', shortTip: 'PEBBLES SIFTED!' };
  }

  if (toolId === 'filter') {
    if (!hasSand) {
      return {
        ok: false,
        reason: 'No fine sand to filter!',
        shortTip: 'NO SAND!',
      };
    }
    if (hasIron) {
      return {
        ok: false,
        reason: 'Iron filings tore the paper filter! Use Magnet first!',
        shortTip: 'FILTER CLOGGED!',
      };
    }
    if (hasPebbles) {
      return {
        ok: false,
        reason: 'Pebbles clogged the paper filter! Use Sieve first!',
        shortTip: 'FILTER CLOGGED!',
      };
    }
    return { ok: true, reason: 'Fine sand trapped by paper filter!', shortTip: 'SAND FILTERED!' };
  }

  // toolId === 'burner'
  if (!hasSalt) {
    return {
      ok: false,
      reason: 'No dissolved salt water left!',
      shortTip: 'NO SALT!',
    };
  }
  if (hasIron || hasPebbles || hasSand) {
    const culprit = hasIron ? 'Iron' : hasPebbles ? 'Pebbles' : 'Sand';
    return {
      ok: false,
      reason: `${culprit} baked into the salt crystals! Remove solids first!`,
      shortTip: 'SOLIDS TRAPPED!',
    };
  }
  if (burnerHeat < 40) {
    return {
      ok: false,
      reason: 'Draft cooled the burner! Tap the burner to relight!',
      shortTip: 'BURNER COLD!',
    };
  }
  return { ok: true, reason: 'Water evaporated — pure crystals!', shortTip: 'PURE CRYSTALS!' };
}

export function generateJarContaminants(orderIndex: number): ContaminantId[] {
  // Progressive difficulty so early jars teach the sequence cleanly
  const presets: ContaminantId[][] = [
    ['iron', 'salt'],
    ['pebbles', 'sand', 'salt'],
    ['iron', 'pebbles', 'salt'],
    ['iron', 'sand', 'salt'],
    ['iron', 'pebbles', 'sand', 'salt'],
  ];
  if (orderIndex < presets.length) {
    return [...presets[orderIndex]];
  }
  // Subsequent orders: mix of 3 and 4 contaminants, always ending in dissolved salt
  const solids: ContaminantId[] = ['iron', 'pebbles', 'sand'];
  const pickAll = orderIndex % 2 === 1 || Math.random() < 0.55;
  if (pickAll) {
    return ['iron', 'pebbles', 'sand', 'salt'];
  }
  const omitIdx = Math.floor(Math.random() * solids.length);
  const chosen = solids.filter((_, i) => i !== omitIdx);
  chosen.push('salt');
  return chosen;
}

export function getRoyalRank(score: number): { grade: string; title: string; color: string } {
  if (score >= 1600) return { grade: 'S', title: 'ROYAL GRAND ALCHEMIST', color: '#ffd86b' };
  if (score >= 1050) return { grade: 'A', title: 'MASTER APOTHECARY', color: '#7be3f5' };
  if (score >= 600) return { grade: 'B', title: 'SKILLED MIXER', color: '#9ee88e' };
  return { grade: 'C', title: 'EAGER APPRENTICE', color: '#f2c18d' };
}
