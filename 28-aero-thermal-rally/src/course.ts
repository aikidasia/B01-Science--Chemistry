import type { CheckpointDef, CourseData, ObstacleDef, PickupDef, ZoneDef } from './types';
import { WORLD_HEIGHT } from './physics';

export const PIXELS_PER_METER = 2.5;
export const TOTAL_DISTANCE_M = 4800;

export function buildRallyCourse(): CourseData {
  const finishX = 180 + TOTAL_DISTANCE_M * PIXELS_PER_METER; // 12,180 px

  // Handcrafted scenic alpine peaks & canyon arches guaranteeing >= 250px clear passage
  const obstacles: ObstacleDef[] = [
    // === LEG 1: Sunlit Emerald Valley (0m - 1500m -> x: 180 .. 3930) ===
    { id: 'pk_1', kind: 'peak', x: 960, width: 220, height: 220 },
    { id: 'pk_2', kind: 'peak', x: 1620, width: 250, height: 270 },
    { id: 'ar_1', kind: 'arch', x: 2240, width: 240, height: 185 },
    { id: 'pk_3', kind: 'peak', x: 2760, width: 260, height: 285 },
    { id: 'pk_4', kind: 'peak', x: 3420, width: 240, height: 240 },
    { id: 'ar_2', kind: 'arch', x: 3680, width: 250, height: 190 },

    // === LEG 2: Frostbite Canyon & Storm Fronts (1500m - 3300m -> x: 3930 .. 8430) ===
    { id: 'pk_5', kind: 'peak', x: 4320, width: 260, height: 295 },
    { id: 'ar_3', kind: 'arch', x: 4860, width: 260, height: 215 },
    { id: 'pk_6', kind: 'peak', x: 5200, width: 250, height: 245 }, // Canyon pass with ar_3/ar_4
    { id: 'ar_4', kind: 'arch', x: 5580, width: 250, height: 210 },
    { id: 'pk_7', kind: 'peak', x: 6120, width: 270, height: 310 },
    { id: 'ar_5', kind: 'arch', x: 6680, width: 260, height: 225 },
    { id: 'pk_8', kind: 'peak', x: 7080, width: 260, height: 265 },
    { id: 'ar_6', kind: 'arch', x: 7600, width: 260, height: 215 },
    { id: 'pk_9', kind: 'peak', x: 8040, width: 270, height: 300 },

    // === LEG 3: Glacial Summit Sprint (3300m - 4800m -> x: 8430 .. 12180) ===
    { id: 'ar_7', kind: 'arch', x: 8740, width: 260, height: 220 },
    { id: 'pk_10', kind: 'peak', x: 9120, width: 270, height: 280 },
    { id: 'ar_8', kind: 'arch', x: 9580, width: 260, height: 225 },
    { id: 'pk_11', kind: 'peak', x: 10020, width: 280, height: 315 },
    { id: 'ar_9', kind: 'arch', x: 10540, width: 260, height: 225 },
    { id: 'pk_12', kind: 'peak', x: 10960, width: 270, height: 275 },
    { id: 'ar_10', kind: 'arch', x: 11380, width: 250, height: 210 },
    { id: 'pk_13', kind: 'peak', x: 11720, width: 240, height: 230 },
  ];

  // Atmospheric Cold Storm Fronts (Charles's Law cooling/downdraft) & Alpine Gales (lateral wind)
  const zones: ZoneDef[] = [
    {
      id: 'cf_1',
      kind: 'cold_front',
      xStart: 2500,
      xEnd: 3250,
      label: 'COLD FRONT',
      ambientTempK: 238,
      downdraft: 135,
    },
    {
      id: 'gale_1',
      kind: 'gale',
      xStart: 3500,
      xEnd: 4150,
      label: 'ALPINE TAILWIND',
      windX: 72,
    },
    {
      id: 'cf_2',
      kind: 'cold_front',
      xStart: 4650,
      xEnd: 5650,
      label: 'ICY DOWNDRAFT',
      ambientTempK: 228,
      downdraft: 165,
    },
    {
      id: 'gale_2',
      kind: 'gale',
      xStart: 5900,
      xEnd: 6750,
      label: 'CANYON HEADWIND',
      windX: -62,
    },
    {
      id: 'cf_3',
      kind: 'cold_front',
      xStart: 7000,
      xEnd: 7850,
      label: 'FROST STORM',
      ambientTempK: 226,
      downdraft: 175,
    },
    {
      id: 'gale_3',
      kind: 'gale',
      xStart: 8500,
      xEnd: 9450,
      label: 'SUMMIT GALE',
      windX: 82,
    },
    {
      id: 'cf_4',
      kind: 'cold_front',
      xStart: 9700,
      xEnd: 10680,
      label: 'GLACIAL SQUALL',
      ambientTempK: 224,
      downdraft: 185,
    },
    {
      id: 'gale_4',
      kind: 'gale',
      xStart: 10900,
      xEnd: 11700,
      label: 'RIDGE CROSSWIND',
      windX: -58,
    },
  ];

  // Collectible Propane Canisters & Upgraded Brass Valves (Mk.II, Mk.III, Mk.IV)
  const pickups: PickupDef[] = [
    { id: 'fuel_1', kind: 'fuel', x: 1470, y: 285 },
    { id: 'valve_2', kind: 'valve', x: 2020, y: 360, tier: 2 },
    { id: 'fuel_2', kind: 'fuel', x: 3120, y: 270 },
    { id: 'fuel_3', kind: 'fuel', x: 4580, y: 280 },
    { id: 'valve_3', kind: 'valve', x: 5860, y: 310, tier: 3 },
    { id: 'fuel_4', kind: 'fuel', x: 6420, y: 240 },
    { id: 'fuel_5', kind: 'fuel', x: 7820, y: 330 },
    { id: 'valve_4', kind: 'valve', x: 8920, y: 350, tier: 4 },
    { id: 'fuel_6', kind: 'fuel', x: 9800, y: 250 },
    { id: 'fuel_7', kind: 'fuel', x: 11180, y: 300 },
  ];

  // Rally Checkpoint Sky-Buoy Rings
  const checkpoints: CheckpointDef[] = [
    { id: 'cp_1', index: 1, x: 1260, y: 330, legName: 'Emerald Valley' },
    { id: 'cp_2', index: 2, x: 2460, y: 360, legName: 'Emerald Valley' },
    { id: 'cp_3', index: 3, x: 3920, y: 320, legName: 'Frostbite Canyon' },
    { id: 'cp_4', index: 4, x: 5400, y: 330, legName: 'Frostbite Canyon' },
    { id: 'cp_5', index: 5, x: 6900, y: 340, legName: 'Frostbite Canyon' },
    { id: 'cp_6', index: 6, x: 8420, y: 310, legName: 'Glacial Summit' },
    { id: 'cp_7', index: 7, x: 9800, y: 340, legName: 'Glacial Summit' },
    { id: 'cp_8', index: 8, x: 11160, y: 330, legName: 'Glacial Summit' },
  ];

  return {
    totalDistanceM: TOTAL_DISTANCE_M,
    pixelsPerMeter: PIXELS_PER_METER,
    finishX,
    worldHeight: WORLD_HEIGHT,
    obstacles,
    zones,
    pickups,
    checkpoints,
  };
}

export function getLegNameForDistance(distanceM: number): string {
  if (distanceM < 1500) return 'LEG 1 · EMERALD VALLEY';
  if (distanceM < 3300) return 'LEG 2 · FROSTBITE CANYON';
  return 'LEG 3 · GLACIAL SUMMIT';
}
