import { LabOrder, REAGENT_LIST, ReagentId } from './types';

export const SHIFT_TOTAL_ORDERS = 6;

interface OrderTemplate {
  batchType: 'IV DRIP' | 'DYE BATH';
  reagent: ReagentId;
  stockMolarity: number;
  targetMolarity: number;
  targetVolumeMl: number;
  tolerancePct: number;
  volatileFizz: boolean;
  powerSurgeEnabled: boolean;
  bottleMolarities: Record<ReagentId, number>;
}

const CURATED_SHIFT: OrderTemplate[] = [
  {
    batchType: 'IV DRIP',
    reagent: 'cobalt',
    stockMolarity: 2.0,
    targetMolarity: 0.5,
    targetVolumeMl: 100, // V1 = (0.5 * 100) / 2.0 = 25.0 mL
    tolerancePct: 0.06,
    volatileFizz: false,
    powerSurgeEnabled: false,
    bottleMolarities: { cobalt: 2.0, emerald: 4.0, magenta: 5.0 },
  },
  {
    batchType: 'DYE BATH',
    reagent: 'emerald',
    stockMolarity: 5.0,
    targetMolarity: 0.6,
    targetVolumeMl: 250, // V1 = (0.6 * 250) / 5.0 = 30.0 mL
    tolerancePct: 0.055,
    volatileFizz: true,
    powerSurgeEnabled: false,
    bottleMolarities: { cobalt: 2.0, emerald: 5.0, magenta: 4.0 },
  },
  {
    batchType: 'IV DRIP',
    reagent: 'magenta',
    stockMolarity: 4.0,
    targetMolarity: 0.4,
    targetVolumeMl: 500, // V1 = (0.4 * 500) / 4.0 = 50.0 mL
    tolerancePct: 0.05,
    volatileFizz: false,
    powerSurgeEnabled: true,
    bottleMolarities: { cobalt: 5.0, emerald: 2.0, magenta: 4.0 },
  },
  {
    batchType: 'DYE BATH',
    reagent: 'cobalt',
    stockMolarity: 10.0,
    targetMolarity: 0.75,
    targetVolumeMl: 200, // V1 = (0.75 * 200) / 10.0 = 15.0 mL
    tolerancePct: 0.045,
    volatileFizz: true,
    powerSurgeEnabled: false,
    bottleMolarities: { cobalt: 10.0, emerald: 5.0, magenta: 8.0 },
  },
  {
    batchType: 'IV DRIP',
    reagent: 'emerald',
    stockMolarity: 8.0,
    targetMolarity: 0.5,
    targetVolumeMl: 200, // V1 = (0.5 * 200) / 8.0 = 12.5 mL
    tolerancePct: 0.04,
    volatileFizz: true,
    powerSurgeEnabled: true,
    bottleMolarities: { cobalt: 4.0, emerald: 8.0, magenta: 10.0 },
  },
  {
    batchType: 'IV DRIP',
    reagent: 'magenta',
    stockMolarity: 10.0,
    targetMolarity: 0.9,
    targetVolumeMl: 250, // V1 = (0.9 * 250) / 10.0 = 22.5 mL
    tolerancePct: 0.035,
    volatileFizz: true,
    powerSurgeEnabled: true,
    bottleMolarities: { cobalt: 5.0, emerald: 8.0, magenta: 10.0 },
  },
];

const ENDLESS_STOCK_CHOICES = [2.0, 4.0, 5.0, 8.0, 10.0];
const ENDLESS_VOLUME_CHOICES = [100, 200, 250, 500];

export function generateOrder(orderNumber: number, mode: 'shift' | 'endless'): LabOrder {
  if (mode === 'shift' && orderNumber >= 1 && orderNumber <= CURATED_SHIFT.length) {
    const t = CURATED_SHIFT[orderNumber - 1];
    const v1 = Math.round(((t.targetMolarity * t.targetVolumeMl) / t.stockMolarity) * 10) / 10;
    return {
      orderNumber,
      batchCode: `RX-${100 + orderNumber * 17}`,
      batchType: t.batchType,
      reagent: t.reagent,
      stockMolarity: t.stockMolarity,
      bottleMolarities: { ...t.bottleMolarities },
      targetMolarity: t.targetMolarity,
      targetVolumeMl: t.targetVolumeMl,
      requiredStockMl: v1,
      tolerancePct: t.tolerancePct,
      volatileFizz: t.volatileFizz,
      powerSurgeEnabled: t.powerSurgeEnabled,
    };
  }

  // Procedural clean-math order for Endless Shift
  const reagent = REAGENT_LIST[(orderNumber - 1 + Math.floor(Math.random() * 3)) % 3];
  const batchType: 'IV DRIP' | 'DYE BATH' = orderNumber % 2 === 1 ? 'IV DRIP' : 'DYE BATH';
  const stockMolarity =
    ENDLESS_STOCK_CHOICES[Math.floor(Math.random() * ENDLESS_STOCK_CHOICES.length)];
  const targetVolumeMl =
    ENDLESS_VOLUME_CHOICES[Math.floor(Math.random() * ENDLESS_VOLUME_CHOICES.length)];

  // Pick a clean V1 in 0.5 mL increments between 5% and 35% of V2 so M2 is clean to 2 decimals
  const candidates: Array<{ v1: number; m2: number }> = [];
  const minV1 = Math.max(5, Math.ceil(targetVolumeMl * 0.05));
  const maxV1 = Math.min(80, Math.floor(targetVolumeMl * 0.35));
  for (let halfMl = minV1 * 2; halfMl <= maxV1 * 2; halfMl++) {
    const v1 = halfMl / 2;
    const rawM2 = (stockMolarity * v1) / targetVolumeMl;
    const roundedM2 = Math.round(rawM2 * 100) / 100;
    if (
      roundedM2 >= 0.15 &&
      roundedM2 <= 2.5 &&
      Math.abs(rawM2 - roundedM2) < 0.0005
    ) {
      candidates.push({ v1, m2: roundedM2 });
    }
  }

  const pick =
    candidates.length > 0
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : { v1: 25, m2: (stockMolarity * 25) / targetVolumeMl };

  const bottleMolarities: Record<ReagentId, number> = {
    cobalt: ENDLESS_STOCK_CHOICES[Math.floor(Math.random() * ENDLESS_STOCK_CHOICES.length)],
    emerald: ENDLESS_STOCK_CHOICES[Math.floor(Math.random() * ENDLESS_STOCK_CHOICES.length)],
    magenta: ENDLESS_STOCK_CHOICES[Math.floor(Math.random() * ENDLESS_STOCK_CHOICES.length)],
  };
  bottleMolarities[reagent] = stockMolarity;

  const tolerancePct = Math.max(0.03, 0.06 - Math.min(orderNumber, 10) * 0.003);

  return {
    orderNumber,
    batchCode: `RX-${200 + orderNumber * 23}`,
    batchType,
    reagent,
    stockMolarity,
    bottleMolarities,
    targetMolarity: pick.m2,
    targetVolumeMl,
    requiredStockMl: pick.v1,
    tolerancePct,
    volatileFizz: orderNumber >= 2,
    powerSurgeEnabled: orderNumber >= 3,
  };
}
