import { RoundConfig, UpgradeDef, UpgradeLevels } from './types';

export const ROUNDS: RoundConfig[] = [
  {
    round: 1,
    name: 'Catalytic Ignition',
    targetYield: 18,
    durationSec: 45,
    baseEa: 56,
    initialSolids: 3,
    solidRespawnSec: 12,
    impurityIntervalSec: 11,
    maxImpurities: 2,
    heatRateScale: 0.9,
    brief: 'Raise Temperature & Catalyst Bed so molecules exceed the Ea barrier.',
  },
  {
    round: 2,
    name: 'Surface Area Blitz',
    targetYield: 28,
    durationSec: 50,
    baseEa: 62,
    initialSolids: 5,
    solidRespawnSec: 9,
    impurityIntervalSec: 9.5,
    maxImpurities: 3,
    heatRateScale: 1.0,
    brief: 'Crush large amber chunks into powder to expose reactive surface area.',
  },
  {
    round: 3,
    name: 'Activation Sprint',
    targetYield: 40,
    durationSec: 52,
    baseEa: 72,
    initialSolids: 4,
    solidRespawnSec: 9,
    impurityIntervalSec: 8.5,
    maxImpurities: 3,
    heatRateScale: 1.12,
    brief: 'High Ea barrier! Rely on your Catalyst Bed to avoid thermal runaway.',
  },
  {
    round: 4,
    name: 'Contaminant Surge',
    targetYield: 54,
    durationSec: 55,
    baseEa: 74,
    initialSolids: 5,
    solidRespawnSec: 8.5,
    impurityIntervalSec: 6.8,
    maxImpurities: 4,
    heatRateScale: 1.18,
    brief: 'Zap rogue impurities fast to trigger 2x Cyan Spark Shower boosts!',
  },
  {
    round: 5,
    name: 'Supercritical Deadline',
    targetYield: 70,
    durationSec: 58,
    baseEa: 80,
    initialSolids: 6,
    solidRespawnSec: 8,
    impurityIntervalSec: 6.0,
    maxImpurities: 4,
    heatRateScale: 1.28,
    brief: 'Master all four kinetics dials before the reactor hits critical heat.',
  },
];

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'precisionDials',
    name: 'Precision Dials',
    desc: 'Faster dial response & +12% alignment assist per level.',
    maxLevel: 3,
    baseCost: 50,
    costStep: 45,
  },
  {
    id: 'reinforcedChamber',
    name: 'Reinforced Chamber',
    desc: '-18% heat buildup & +25% faster thermal cooling per level.',
    maxLevel: 3,
    baseCost: 55,
    costStep: 50,
  },
  {
    id: 'autoCrusher',
    name: 'Auto-Crusher',
    desc: 'Auto-fractures solid chunks periodically & boosts Crush yield.',
    maxLevel: 3,
    baseCost: 60,
    costStep: 50,
  },
  {
    id: 'catalystMatrix',
    name: 'Catalyst Matrix',
    desc: 'Lowers activation energy Ea further & boosts catalyst pad aura.',
    maxLevel: 3,
    baseCost: 65,
    costStep: 55,
  },
  {
    id: 'impurityScanner',
    name: 'Impurity Scanner',
    desc: 'Neon lock rings, +2.5s cyan boost duration & +15 bonus credits/zap.',
    maxLevel: 3,
    baseCost: 50,
    costStep: 45,
  },
];

export function createInitialUpgrades(): UpgradeLevels {
  return {
    precisionDials: 0,
    reinforcedChamber: 0,
    autoCrusher: 0,
    catalystMatrix: 0,
    impurityScanner: 0,
  };
}

export function getUpgradeCost(def: UpgradeDef, currentLevel: number): number {
  return def.baseCost + currentLevel * def.costStep;
}
