import type {
  ActivatorDef,
  EngineeringOrder,
  PouchMaterialDef,
  PrototypeConfig,
  ReagentDef,
} from '../types';

export const AMBIENT_TEMP_C = 20.0;

export const REAGENTS: ReagentDef[] = [
  {
    id: 'nh4no3',
    name: 'Ammonium Nitrate',
    shortName: 'Ammonium Nitrate',
    formula: 'NH₄NO₃',
    type: 'endothermic',
    deltaH: 25.7,
    ea: 42,
    compatibleActivator: 'water',
    maxDeltaTempC: -29.0, // down to -9°C at 100% fill
    pressureFactor: 68,
    color: 0xe0f2fe,
    colorCss: '#bae6fd',
    description: 'Strong endothermic salt used in rapid alpine cold packs.',
  },
  {
    id: 'urea',
    name: 'Urea',
    shortName: 'Urea',
    formula: 'CO(NH₂)₂',
    type: 'endothermic',
    deltaH: 15.3,
    ea: 32,
    compatibleActivator: 'water',
    maxDeltaTempC: -17.5, // down to +2.5°C at 100% fill
    pressureFactor: 42,
    color: 0xf0f9ff,
    colorCss: '#e0f2fe',
    description: 'Gentle endothermic cooling with low internal pouch pressure.',
  },
  {
    id: 'cacl2',
    name: 'Calcium Chloride',
    shortName: 'Calcium Chloride',
    formula: 'CaCl₂',
    type: 'exothermic',
    deltaH: -81.3,
    ea: 36,
    compatibleActivator: 'water',
    maxDeltaTempC: 54.0, // up to 74°C at 100% fill
    pressureFactor: 86,
    color: 0xfed7aa,
    colorCss: '#fdba74',
    description: 'High-output exothermic salt; generates intense heat and pressure.',
  },
  {
    id: 'mgso4',
    name: 'Magnesium Sulfate',
    shortName: 'Mag. Sulfate',
    formula: 'MgSO₄',
    type: 'exothermic',
    deltaH: -91.2,
    ea: 40,
    compatibleActivator: 'water',
    maxDeltaTempC: 60.0, // up to 80°C at 100% fill
    pressureFactor: 94,
    color: 0xffedd5,
    colorCss: '#fed7aa',
    description: 'Anhydrous exothermic salt for extreme polar summit heating.',
  },
  {
    id: 'fe_nacl',
    name: 'Iron + Salt',
    shortName: 'Iron + Salt',
    formula: 'Fe + NaCl',
    type: 'exothermic',
    deltaH: -48.5,
    ea: 28,
    compatibleActivator: 'oxygen',
    maxDeltaTempC: 38.0, // up to 58°C at 100% fill
    pressureFactor: 45,
    color: 0xcbd5e1,
    colorCss: '#94a3b8',
    description: 'Steady air-activated iron oxidation ideal for arctic hand warmers.',
  },
  {
    id: 'na_acetate',
    name: 'Sodium Acetate',
    shortName: 'Sodium Acetate',
    formula: 'CH₃COONa',
    type: 'exothermic',
    deltaH: -19.7,
    ea: 24,
    compatibleActivator: 'click_disc',
    maxDeltaTempC: 35.0, // up to 55°C at 100% fill
    pressureFactor: 38,
    color: 0xfef3c7,
    colorCss: '#fde68a',
    description: 'Supersaturated crystallization gel triggered by a metal click-disc.',
  },
];

export const ACTIVATORS: ActivatorDef[] = [
  {
    id: 'water',
    name: 'Water Blister',
    shortName: 'H₂O Blister',
    formula: 'H₂O',
    color: 0x38bdf8,
  },
  {
    id: 'oxygen',
    name: 'Oxygen Vent',
    shortName: 'O₂ Vent',
    formula: 'O₂',
    color: 0x94a3b8,
  },
  {
    id: 'click_disc',
    name: 'Click-Disc',
    shortName: 'Click-Disc',
    formula: 'Snap',
    color: 0xfbbf24,
  },
];

export const FILL_RATIOS: { value: number; label: string }[] = [
  { value: 0.4, label: '40%' },
  { value: 0.65, label: '65%' },
  { value: 0.85, label: '85%' },
  { value: 1.0, label: '100%' },
];

export const POUCH_MATERIALS: PouchMaterialDef[] = [
  {
    id: 'vinyl',
    name: 'Standard Vinyl',
    shortName: 'Vinyl (2.0m)',
    maxPressurePsi: 66,
    maxDropMeters: 2.0,
    accentColor: 0x94a3b8,
    bodyColor: 0x334155,
  },
  {
    id: 'tpu',
    name: 'Double-Seam TPU',
    shortName: 'TPU (3.2m)',
    maxPressurePsi: 86,
    maxDropMeters: 3.2,
    accentColor: 0x38bdf8,
    bodyColor: 0x1e293b,
  },
  {
    id: 'kevlar',
    name: 'Alpine Ripstop Kevlar',
    shortName: 'Kevlar (5.0m)',
    maxPressurePsi: 118,
    maxDropMeters: 5.0,
    accentColor: 0xfb923c,
    bodyColor: 0x1e293b,
  },
];

export const ORDERS: EngineeringOrder[] = [
  {
    id: 'order_01',
    code: 'ORD-01',
    title: 'Hiker Ankle Cold Pack',
    client: 'Cascade Trail Rescue',
    requiredType: 'endothermic',
    targetMinC: -5,
    targetMaxC: 5,
    dropHeightM: 1.5,
    hint: 'Needs Endothermic (+ΔH) salt + H₂O blister to chill down to ~0°C.',
  },
  {
    id: 'order_02',
    code: 'ORD-02',
    title: 'Arctic Hand Warmer',
    client: 'Svalbard Polar Team',
    requiredType: 'exothermic',
    targetMinC: 45,
    targetMaxC: 60,
    dropHeightM: 2.0,
    hint: 'Needs Exothermic (-ΔH) reaction. Try Iron + O₂ Vent, Sodium Acetate + Click-Disc, or CaCl₂ + H₂O.',
  },
  {
    id: 'order_03',
    code: 'ORD-03',
    title: 'Gentle Wrist Compress',
    client: 'Alpine Ski Patrol',
    requiredType: 'endothermic',
    targetMinC: 6,
    targetMaxC: 14,
    dropHeightM: 2.0,
    hint: 'Mild endothermic cooling (+ΔH). Tune fill ratio with Urea or NH₄NO₃ + H₂O.',
  },
  {
    id: 'order_04',
    code: 'ORD-04',
    title: 'Basecamp Boot Heater',
    client: 'Denali Ice Climbers',
    requiredType: 'exothermic',
    targetMinC: 50,
    targetMaxC: 64,
    dropHeightM: 3.0,
    hint: 'High-impact 3.0m drop requires Double-Seam TPU or Kevlar pouch seal!',
  },
  {
    id: 'order_05',
    code: 'ORD-05',
    title: 'Rescue Cryo-Splint',
    client: 'Glacier Medevac',
    requiredType: 'endothermic',
    targetMinC: -10,
    targetMaxC: -2,
    dropHeightM: 3.5,
    hint: 'Deep sub-zero endothermic cooling: Ammonium Nitrate + H₂O at high fill + Kevlar seal.',
  },
  {
    id: 'order_06',
    code: 'ORD-06',
    title: 'Polar Beacon Heater',
    client: 'Antarctic Weather Ops',
    requiredType: 'exothermic',
    targetMinC: 66,
    targetMaxC: 82,
    dropHeightM: 4.5,
    hint: 'Extreme heat & 4.5m drop: CaCl₂ or MgSO₄ + H₂O at 85–100% fill inside Kevlar pouch.',
  },
];

export function getReagent(id: string): ReagentDef {
  return REAGENTS.find((r) => r.id === id) ?? REAGENTS[0];
}

export function getActivator(id: string): ActivatorDef {
  return ACTIVATORS.find((a) => a.id === id) ?? ACTIVATORS[0];
}

export function getPouchMaterial(id: string): PouchMaterialDef {
  return POUCH_MATERIALS.find((p) => p.id === id) ?? POUCH_MATERIALS[0];
}

export function getOrder(id: string): EngineeringOrder {
  return ORDERS.find((o) => o.id === id) ?? ORDERS[0];
}

export interface ReactionPhysics {
  compatible: boolean;
  peakTempC: number;
  peakPressurePsi: number;
  effectiveDeltaH: number;
  willBurstOnActivation: boolean;
}

export function computeReactionPhysics(config: PrototypeConfig): ReactionPhysics {
  const reagent = getReagent(config.reagentId);
  const pouch = getPouchMaterial(config.pouchId);
  const compatible = reagent.compatibleActivator === config.activatorId;

  if (!compatible) {
    return {
      compatible: false,
      peakTempC: AMBIENT_TEMP_C,
      peakPressurePsi: 16,
      effectiveDeltaH: 0,
      willBurstOnActivation: false,
    };
  }

  // Fill ratio scales temperature shift smoothly
  const deltaT = reagent.maxDeltaTempC * config.fillRatio;
  const peakTempC = Math.round((AMBIENT_TEMP_C + deltaT) * 10) / 10;
  const peakPressurePsi = Math.round(14 + reagent.pressureFactor * config.fillRatio);
  const effectiveDeltaH = Math.round(reagent.deltaH * config.fillRatio * 10) / 10;
  const willBurstOnActivation = peakPressurePsi > pouch.maxPressurePsi;

  return {
    compatible: true,
    peakTempC,
    peakPressurePsi,
    effectiveDeltaH,
    willBurstOnActivation,
  };
}
