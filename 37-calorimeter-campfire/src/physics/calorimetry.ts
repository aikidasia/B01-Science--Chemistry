import { ChallengeConfig, MaterialId, MaterialSpec } from '../types';

export const WATER_SPECIFIC_HEAT = 4.184; // J / (g * °C)
export const AMBIENT_TEMP_C = 20.0;

export const MATERIALS: Record<MaterialId, MaterialSpec> = {
  water: {
    id: 'water',
    name: 'Water Capsule',
    symbol: 'H₂O',
    specificHeat: 4.184,
    baseTint: 0xffffff,
    spriteKey: 'water_flask',
    description: 'Sealed thermal water reference flask (c = 4.184 J/g°C).',
  },
  aluminum: {
    id: 'aluminum',
    name: 'Aluminum',
    symbol: 'Al',
    specificHeat: 0.897,
    baseTint: 0xd8e2ea,
    spriteKey: 'ingot_raw',
    description: 'Lightweight silvery metal with high specific heat (0.897 J/g°C).',
  },
  iron: {
    id: 'iron',
    name: 'Iron',
    symbol: 'Fe',
    specificHeat: 0.449,
    baseTint: 0x9aa0a8,
    spriteKey: 'ingot_raw',
    description: 'Dense forged dark-gray metal with moderate specific heat (0.449 J/g°C).',
  },
  copper: {
    id: 'copper',
    name: 'Copper',
    symbol: 'Cu',
    specificHeat: 0.385,
    baseTint: 0xd99b78,
    spriteKey: 'ingot_raw',
    description: 'Conductive reddish-bronze metal with low specific heat (0.385 J/g°C).',
  },
};

export const CHALLENGES: ChallengeConfig[] = [
  {
    id: 1,
    title: 'Sample #1: Unknown Light Ingot',
    mode: 'identify',
    subtitle: 'Heat this 200 g mystery ore, drop it into 100 g water, and deduce its specific heat (c).',
    materialId: 'aluminum',
    blockMassG: 200,
    waterMassG: 100,
    waterInitialC: 20.0,
  },
  {
    id: 2,
    title: 'Bath #1: Warm Mineral Soak',
    mode: 'thermal_bath',
    subtitle: 'Brew a 35.0°C bath (±2.0°C; 3★ within ±0.8°C) using 150 g Aluminum in 120 g water.',
    materialId: 'aluminum',
    blockMassG: 150,
    waterMassG: 120,
    waterInitialC: 20.0,
    targetTempC: 35.0,
    toleranceC: 2.0,
    perfectToleranceC: 0.8,
  },
  {
    id: 3,
    title: 'Sample #2: Heavy Forge Ore',
    mode: 'identify',
    subtitle: 'Identify this 250 g unknown ingot by measuring T_eq in 100 g water at 20.0°C.',
    materialId: 'iron',
    blockMassG: 250,
    waterMassG: 100,
    waterInitialC: 20.0,
  },
  {
    id: 4,
    title: 'Bath #2: Copper Tempering Bath',
    mode: 'thermal_bath',
    subtitle: 'Brew a 32.0°C bath (±1.8°C; 3★ within ±0.7°C) using 200 g Copper in 100 g water.',
    materialId: 'copper',
    blockMassG: 200,
    waterMassG: 100,
    waterInitialC: 20.0,
    targetTempC: 32.0,
    toleranceC: 1.8,
    perfectToleranceC: 0.7,
  },
  {
    id: 5,
    title: 'Sample #3: Riverbed Ingot',
    mode: 'identify',
    subtitle: 'Test this 220 g mystery ore in 100 g water. Watch out for curious raccoons!',
    materialId: 'copper',
    blockMassG: 220,
    waterMassG: 100,
    waterInitialC: 20.0,
  },
  {
    id: 6,
    title: 'Bath #3: Reference Water Bath',
    mode: 'thermal_bath',
    subtitle: 'Brew a 44.0°C bath (±1.5°C; 3★ within ±0.6°C) using the 100 g Water Capsule in 150 g water.',
    materialId: 'water',
    blockMassG: 100,
    waterMassG: 150,
    waterInitialC: 20.0,
    targetTempC: 44.0,
    toleranceC: 1.5,
    perfectToleranceC: 0.6,
  },
];

/**
 * Exact thermal equilibrium temperature obeying q_lost = -q_gained:
 * m_b * c_b * (T_b - T_eq) = m_w * c_w * (T_eq - T_w)
 */
export function computeEquilibriumTemp(
  mBlockG: number,
  cBlock: number,
  tBlockInitialC: number,
  mWaterG: number,
  tWaterInitialC: number
): number {
  const num = mBlockG * cBlock * tBlockInitialC + mWaterG * WATER_SPECIFIC_HEAT * tWaterInitialC;
  const den = mBlockG * cBlock + mWaterG * WATER_SPECIFIC_HEAT;
  return num / den;
}

/**
 * Heat gained by water: q = m_w * c_w * (T_w - T_w0)
 */
export function computeWaterHeatJ(
  mWaterG: number,
  tWaterInitialC: number,
  tWaterCurrentC: number
): number {
  return mWaterG * WATER_SPECIFIC_HEAT * (tWaterCurrentC - tWaterInitialC);
}

/**
 * Deduce specific heat of the block from measured equilibrium:
 * c_b = (m_w * c_w * (T_eq - T_w0)) / (m_b * (T_b0 - T_eq))
 */
export function deduceSpecificHeat(
  mWaterG: number,
  tWaterInitialC: number,
  tEqC: number,
  mBlockG: number,
  tBlockInitialC: number
): number | null {
  const dTBlock = tBlockInitialC - tEqC;
  const dTWater = tEqC - tWaterInitialC;
  if (dTBlock <= 1.0 || dTWater <= 0.2) return null;
  return (mWaterG * WATER_SPECIFIC_HEAT * dTWater) / (mBlockG * dTBlock);
}

/**
 * Required initial block temperature to reach targetEqC in thermal bath mode:
 * T_b0 = T_target + (m_w * c_w * (T_target - T_w0)) / (m_b * c_b)
 */
export function computeRequiredBlockTemp(
  mBlockG: number,
  cBlock: number,
  mWaterG: number,
  tWaterInitialC: number,
  targetEqC: number
): number {
  return targetEqC + (mWaterG * WATER_SPECIFIC_HEAT * (targetEqC - tWaterInitialC)) / (mBlockG * cBlock);
}

/**
 * Compute glowing color tint for a heated metal ingot as a function of temperature (°C).
 */
export function computeHeatTint(tempC: number, baseTint: number, isMystery: boolean): number {
  const neutralBase = isMystery ? 0xc2c8cf : baseTint;
  if (tempC <= 40) return neutralBase;
  const t = Math.min(1, Math.max(0, (tempC - 40) / 170));
  const r0 = (neutralBase >> 16) & 0xff;
  const g0 = (neutralBase >> 8) & 0xff;
  const b0 = neutralBase & 0xff;

  // Vivid incandescent amber-orange glow (0xff6a14 -> 0xffa638 at peak)
  const r1 = 255;
  const g1 = Math.round(92 + 78 * t);
  const b1 = Math.round(16 + 24 * t * t);

  const r = Math.round(r0 + (r1 - r0) * t);
  const g = Math.round(g0 + (g1 - g0) * t);
  const b = Math.round(b0 + (b1 - b0) * t);
  return (r << 16) | (g << 8) | b;
}
