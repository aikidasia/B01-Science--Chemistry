import { BayConfig, ReactionItem, ReactionType } from '../types';

export const BAY_CONFIGS: BayConfig[] = [
  {
    index: 0,
    type: 'synthesis',
    label: 'SYNTHESIS',
    shortLabel: 'SYNTH',
    pattern: 'A + B → AB',
    colorHex: '#22c55e',
    colorNum: 0x22c55e,
    glowHex: '#86efac',
    spriteKey: 'bay_synthesis',
    nx: 0.87,
    ny: 0.17,
  },
  {
    index: 1,
    type: 'decomposition',
    label: 'DECOMPOSITION',
    shortLabel: 'DECOMP',
    pattern: 'AB → A + B',
    colorHex: '#06b6d4',
    colorNum: 0x06b6d4,
    glowHex: '#67e8f9',
    spriteKey: 'bay_decomposition',
    nx: 0.87,
    ny: 0.34,
  },
  {
    index: 2,
    type: 'single',
    label: 'SINGLE REPL.',
    shortLabel: 'SINGLE',
    pattern: 'A + BC → AC + B',
    colorHex: '#f59e0b',
    colorNum: 0xf59e0b,
    glowHex: '#fcd34d',
    spriteKey: 'bay_single',
    nx: 0.87,
    ny: 0.51,
  },
  {
    index: 3,
    type: 'double',
    label: 'DOUBLE REPL.',
    shortLabel: 'DOUBLE',
    pattern: 'AB + CD → AD + CB',
    colorHex: '#c084fc',
    colorNum: 0xc084fc,
    glowHex: '#e9d5ff',
    spriteKey: 'bay_double',
    nx: 0.87,
    ny: 0.68,
  },
  {
    index: 4,
    type: 'combustion',
    label: 'COMBUSTION',
    shortLabel: 'COMBUST',
    pattern: 'CxHy + O₂ → CO₂ + H₂O',
    colorHex: '#f97316',
    colorNum: 0xf97316,
    glowHex: '#fdba74',
    spriteKey: 'bay_combustion',
    nx: 0.87,
    ny: 0.85,
  },
];

export const BAY_BY_TYPE: Record<ReactionType, BayConfig> = {
  synthesis: BAY_CONFIGS[0],
  decomposition: BAY_CONFIGS[1],
  single: BAY_CONFIGS[2],
  double: BAY_CONFIGS[3],
  combustion: BAY_CONFIGS[4],
};

/**
 * 40 authentic High School Chemistry (G9–G11) reactions across all 5 classifications.
 * Cargo pattern dots represent generic element groups (not bay colors) so players
 * classify using chemical reaction patterns rather than simple color matching.
 */
export const REACTION_BANK: ReactionItem[] = [
  // SYNTHESIS (A + B -> AB)
  { id: 'syn1', equation: '2H₂ + O₂ → 2H₂O', type: 'synthesis', tier: 1, cargoPattern: ['#38bdf8', '#fb7185'] },
  { id: 'syn2', equation: '2Na + Cl₂ → 2NaCl', type: 'synthesis', tier: 1, cargoPattern: ['#e2e8f0', '#a3e635'] },
  { id: 'syn3', equation: '2Mg + O₂ → 2MgO', type: 'synthesis', tier: 1, cargoPattern: ['#cbd5e1', '#fb7185'] },
  { id: 'syn4', equation: 'N₂ + 3H₂ → 2NH₃', type: 'synthesis', tier: 2, cargoPattern: ['#60a5fa', '#38bdf8'] },
  { id: 'syn5', equation: '4Fe + 3O₂ → 2Fe₂O₃', type: 'synthesis', tier: 2, cargoPattern: ['#fb923c', '#fb7185'] },
  { id: 'syn6', equation: 'S + O₂ → SO₂', type: 'synthesis', tier: 1, cargoPattern: ['#facc15', '#fb7185'] },
  { id: 'syn7', equation: 'CaO + H₂O → Ca(OH)₂', type: 'synthesis', tier: 3, cargoPattern: ['#94a3b8', '#38bdf8'] },
  { id: 'syn8', equation: '2K + Br₂ → 2KBr', type: 'synthesis', tier: 2, cargoPattern: ['#c4b5fd', '#f87171'] },

  // DECOMPOSITION (AB -> A + B)
  { id: 'dec1', equation: '2KClO₃ → 2KCl + 3O₂', type: 'decomposition', tier: 1, cargoPattern: ['#e2e8f0', '#fb7185'] },
  { id: 'dec2', equation: '2H₂O₂ → 2H₂O + O₂', type: 'decomposition', tier: 1, cargoPattern: ['#38bdf8', '#fb7185'] },
  { id: 'dec3', equation: 'CaCO₃ → CaO + CO₂', type: 'decomposition', tier: 1, cargoPattern: ['#cbd5e1', '#94a3b8'] },
  { id: 'dec4', equation: '2HgO → 2Hg + O₂', type: 'decomposition', tier: 2, cargoPattern: ['#94a3b8', '#fb7185'] },
  { id: 'dec5', equation: '2H₂O → 2H₂ + O₂', type: 'decomposition', tier: 1, cargoPattern: ['#38bdf8', '#fb7185'] },
  { id: 'dec6', equation: '2NaN₃ → 2Na + 3N₂', type: 'decomposition', tier: 2, cargoPattern: ['#e2e8f0', '#60a5fa'] },
  { id: 'dec7', equation: 'NH₄NO₃ → N₂O + 2H₂O', type: 'decomposition', tier: 3, cargoPattern: ['#60a5fa', '#38bdf8'] },
  { id: 'dec8', equation: '2Ag₂O → 4Ag + O₂', type: 'decomposition', tier: 2, cargoPattern: ['#e2e8f0', '#fb7185'] },

  // SINGLE REPLACEMENT (A + BC -> AC + B)
  { id: 'sng1', equation: 'Zn + 2HCl → ZnCl₂ + H₂', type: 'single', tier: 1, cargoPattern: ['#94a3b8', '#a3e635', '#38bdf8'] },
  { id: 'sng2', equation: 'Fe + CuSO₄ → FeSO₄ + Cu', type: 'single', tier: 1, cargoPattern: ['#fb923c', '#38bdf8', '#facc15'] },
  { id: 'sng3', equation: 'Mg + 2HCl → MgCl₂ + H₂', type: 'single', tier: 1, cargoPattern: ['#cbd5e1', '#a3e635', '#38bdf8'] },
  { id: 'sng4', equation: '2Na + 2H₂O → 2NaOH + H₂', type: 'single', tier: 2, cargoPattern: ['#e2e8f0', '#38bdf8', '#fb7185'] },
  { id: 'sng5', equation: 'Cl₂ + 2KBr → 2KCl + Br₂', type: 'single', tier: 2, cargoPattern: ['#a3e635', '#c4b5fd', '#f87171'] },
  { id: 'sng6', equation: 'Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag', type: 'single', tier: 3, cargoPattern: ['#fb923c', '#e2e8f0', '#60a5fa'] },
  { id: 'sng7', equation: '2Al + 3CuCl₂ → 2AlCl₃ + 3Cu', type: 'single', tier: 2, cargoPattern: ['#cbd5e1', '#fb923c', '#a3e635'] },
  { id: 'sng8', equation: 'Zn + CuSO₄ → ZnSO₄ + Cu', type: 'single', tier: 1, cargoPattern: ['#94a3b8', '#38bdf8', '#facc15'] },

  // DOUBLE REPLACEMENT (AB + CD -> AD + CB)
  { id: 'dbl1', equation: 'AgNO₃ + NaCl → AgCl + NaNO₃', type: 'double', tier: 1, cargoPattern: ['#e2e8f0', '#60a5fa', '#a3e635'] },
  { id: 'dbl2', equation: 'HCl + NaOH → NaCl + H₂O', type: 'double', tier: 1, cargoPattern: ['#38bdf8', '#a3e635', '#fb7185'] },
  { id: 'dbl3', equation: 'BaCl₂ + Na₂SO₄ → BaSO₄ + 2NaCl', type: 'double', tier: 2, cargoPattern: ['#cbd5e1', '#a3e635', '#facc15'] },
  { id: 'dbl4', equation: 'Pb(NO₃)₂ + 2KI → PbI₂ + 2KNO₃', type: 'double', tier: 2, cargoPattern: ['#94a3b8', '#c4b5fd', '#facc15'] },
  { id: 'dbl5', equation: 'Na₂CO₃ + CaCl₂ → CaCO₃ + 2NaCl', type: 'double', tier: 2, cargoPattern: ['#e2e8f0', '#94a3b8', '#a3e635'] },
  { id: 'dbl6', equation: 'FeCl₃ + 3NaOH → Fe(OH)₃ + 3NaCl', type: 'double', tier: 3, cargoPattern: ['#fb923c', '#a3e635', '#38bdf8'] },
  { id: 'dbl7', equation: 'CuSO₄ + 2NaOH → Cu(OH)₂ + Na₂SO₄', type: 'double', tier: 3, cargoPattern: ['#38bdf8', '#facc15', '#e2e8f0'] },
  { id: 'dbl8', equation: 'KOH + HNO₃ → KNO₃ + H₂O', type: 'double', tier: 1, cargoPattern: ['#c4b5fd', '#fb7185', '#60a5fa'] },

  // COMBUSTION (CxHy + O2 -> CO2 + H2O)
  { id: 'cmb1', equation: 'CH₄ + 2O₂ → CO₂ + 2H₂O', type: 'combustion', tier: 1, cargoPattern: ['#64748b', '#38bdf8', '#fb7185'] },
  { id: 'cmb2', equation: 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O', type: 'combustion', tier: 1, cargoPattern: ['#64748b', '#38bdf8', '#fb7185'] },
  { id: 'cmb3', equation: '2C₂H₆ + 7O₂ → 4CO₂ + 6H₂O', type: 'combustion', tier: 2, cargoPattern: ['#64748b', '#38bdf8', '#fb7185'] },
  { id: 'cmb4', equation: 'C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O', type: 'combustion', tier: 2, cargoPattern: ['#64748b', '#fb7185', '#38bdf8'] },
  { id: 'cmb5', equation: '2C₄H₁₀ + 13O₂ → 8CO₂ + 10H₂O', type: 'combustion', tier: 2, cargoPattern: ['#64748b', '#38bdf8', '#fb7185'] },
  { id: 'cmb6', equation: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O', type: 'combustion', tier: 3, cargoPattern: ['#64748b', '#38bdf8', '#fb7185'] },
  { id: 'cmb7', equation: '2C₂H₂ + 5O₂ → 4CO₂ + 2H₂O', type: 'combustion', tier: 2, cargoPattern: ['#64748b', '#38bdf8', '#fb7185'] },
  { id: 'cmb8', equation: 'C₅H₁₂ + 8O₂ → 5CO₂ + 6H₂O', type: 'combustion', tier: 1, cargoPattern: ['#64748b', '#38bdf8', '#fb7185'] },
];

export function pickReaction(
  waveProgress: number,
  avoidType?: ReactionType | null,
  excludeCooldownTypes?: Set<ReactionType>
): ReactionItem {
  const maxTier = waveProgress < 6 ? 1 : waveProgress < 14 ? 2 : 3;
  let pool = REACTION_BANK.filter((r) => r.tier <= maxTier);
  if (excludeCooldownTypes && excludeCooldownTypes.size > 0 && excludeCooldownTypes.size < 5) {
    const openPool = pool.filter((r) => !excludeCooldownTypes.has(r.type));
    if (openPool.length > 0) pool = openPool;
  }
  if (avoidType) {
    const varied = pool.filter((r) => r.type !== avoidType);
    if (varied.length > 0) pool = varied;
  }
  return pool[Math.floor(Math.random() * pool.length)];
}
