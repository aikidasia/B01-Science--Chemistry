import { FlavorDef, FlavorId, MatterState, RoundConfig } from './types';

export const DESIGN_W = 1280;
export const DESIGN_H = 720;

export const MIN_TEMP = -30;
export const MAX_TEMP = 135;
export const MELT_TEMP = 0;
export const BOIL_TEMP = 100;

export const BASE_HEAT_RATE = 54;   // °C per second
export const SUPER_HEAT_RATE = 86;  // °C per second with Super Coils
export const BASE_CRYO_RATE = -54;  // °C per second
export const TURBO_CRYO_RATE = -108; // °C per second with Turbo Cryo-Fans (2x!)

export const LANE_CONFIGS: {
  index: number;
  targetState: MatterState;
  y: number;
  pipeKey: string;
  label: string;
  shortLabel: string;
  rangeText: string;
  accentColor: number;
  accentHex: string;
}[] = [
  {
    index: 0,
    targetState: 'gas',
    y: 204,
    pipeKey: 'pipe_gas',
    label: 'GAS VENT',
    shortLabel: 'GAS',
    rangeText: '≥ 100°C',
    accentColor: 0xff9f43,
    accentHex: '#ff9f43',
  },
  {
    index: 1,
    targetState: 'liquid',
    y: 344,
    pipeKey: 'pipe_liquid',
    label: 'LIQUID FUNNEL',
    shortLabel: 'LIQUID',
    rangeText: '0°–99°C',
    accentColor: 0x38d9a9,
    accentHex: '#38d9a9',
  },
  {
    index: 2,
    targetState: 'solid',
    y: 484,
    pipeKey: 'pipe_solid',
    label: 'SOLID CHUTE',
    shortLabel: 'SOLID',
    rangeText: '< 0°C',
    accentColor: 0x4dd0e1,
    accentHex: '#4dd0e1',
  },
];

export const CHAMBER_XS = [470, 775];
export const BELT_LEFT_X = 195;
export const BELT_RIGHT_X = 1020;
export const PIPE_X = 1110;

export const FLAVORS: Record<FlavorId, FlavorDef> = {
  berry: {
    id: 'berry',
    name: 'Berry Cream',
    tint: 0xff9bb8,
    hex: '#ff7fa6',
    accentHex: '#c93b6b',
    particleColor: 0xffd1e0,
  },
  honey: {
    id: 'honey',
    name: 'Honey Tea',
    tint: 0xffd269,
    hex: '#f5b83d',
    accentHex: '#a8690a',
    particleColor: 0xfff0b3,
  },
  mint: {
    id: 'mint',
    name: 'Mint Ice',
    tint: 0x85edd8,
    hex: '#55d9be',
    accentHex: '#15826c',
    particleColor: 0xd1fff5,
  },
  cocoa: {
    id: 'cocoa',
    name: 'Cocoa Swirl',
    tint: 0xd49c74,
    hex: '#b87a50',
    accentHex: '#693c1e',
    particleColor: 0xf2d4bd,
  },
};

export const FLAVOR_LIST: FlavorId[] = ['berry', 'honey', 'mint', 'cocoa'];

export function getMatterState(temp: number): MatterState {
  if (temp < MELT_TEMP) return 'solid';
  if (temp >= BOIL_TEMP) return 'gas';
  return 'liquid';
}

export function getStateColorHex(state: MatterState): string {
  if (state === 'solid') return '#4dd0e1';
  if (state === 'liquid') return '#38d9a9';
  return '#ff9f43';
}

export function getStateColorNum(state: MatterState): number {
  if (state === 'solid') return 0x4dd0e1;
  if (state === 'liquid') return 0x38d9a9;
  return 0xff9f43;
}

export function getRoundConfig(round: number): RoundConfig {
  if (round <= 1) {
    return {
      round: 1,
      ordersTarget: 4,
      activeLanes: [0, 1, 2],
      spawnIntervalSec: 4.3,
      beltSpeed: 68,
      spurtEnabled: false,
      spurtIntervalSec: 999,
    };
  }
  if (round === 2) {
    return {
      round: 2,
      ordersTarget: 6,
      activeLanes: [0, 1, 2],
      spawnIntervalSec: 3.7,
      beltSpeed: 76,
      spurtEnabled: true,
      spurtIntervalSec: 20,
    };
  }
  if (round === 3) {
    return {
      round: 3,
      ordersTarget: 8,
      activeLanes: [0, 1, 2],
      spawnIntervalSec: 3.3,
      beltSpeed: 84,
      spurtEnabled: true,
      spurtIntervalSec: 17,
    };
  }
  return {
    round,
    ordersTarget: 8 + (round - 3) * 2,
    activeLanes: [0, 1, 2],
    spawnIntervalSec: Math.max(2.3, 3.3 - (round - 3) * 0.22),
    beltSpeed: Math.min(112, 84 + (round - 3) * 6),
    spurtEnabled: true,
    spurtIntervalSec: Math.max(13, 17 - (round - 3) * 1),
  };
}
