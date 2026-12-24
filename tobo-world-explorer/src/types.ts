export type GradeTier = 'elementary' | 'middle' | 'high';

export type DistrictId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type AccessoryKind =
  | 'goggles'
  | 'harbor_cap'
  | 'apothecary_hat'
  | 'chef_hat'
  | 'drone_antenna'
  | 'quantum_visor'
  | 'magnifying_visor'
  | 'periodic_scarf'
  | 'rover_dish'
  | 'concierge_cap'
  | 'crystal_wand'
  | 'tether_visor'
  | 'drafter_beret'
  | 'geometry_halo'
  | 'courier_cap'
  | 'smith_goggles'
  | 'inspector_cap'
  | 'reactor_helm'
  | 'railway_cap'
  | 'guild_crown'
  | 'detective_hat'
  | 'hard_hat'
  | 'mission_headset'
  | 'supervisor_cap'
  | 'process_visor'
  | 'astro_visor'
  | 'sub_helm'
  | 'aeronaut_goggles'
  | 'mars_visor'
  | 'scuba_mask'
  | 'barista_cap'
  | 'pharmacist_cap'
  | 'winter_beanie'
  | 'biologist_hat'
  | 'analyst_glasses'
  | 'bio_halo'
  | 'explorer_hat'
  | 'alpine_beanie'
  | 'cartographer_hat'
  | 'racer_helmet'
  | 'plant_headset'
  | 'spark_goggles'
  | 'marine_helmet'
  | 'designer_beret'
  | 'botanical_hat'
  | 'weaver_band'
  | 'archaeology_hat'
  | 'nuclear_visor'
  | 'pyro_glasses'
  | 'eco_cap';

export type BuildingAnimKind =
  | 'steam'
  | 'bobbing'
  | 'bubbles'
  | 'orbit'
  | 'sparkle'
  | 'neon'
  | 'smoke'
  | 'rocket'
  | 'fireworks'
  | 'waves'
  | 'snow'
  | 'flame';

export interface DistrictDef {
  id: DistrictId;
  name: string;
  shortName: string;
  icon: string;
  appearance: string;
  startX: number;
  endX: number;
  accentColor: string;
  pillColor: string;
  groundColor: number;
  groundStripeColor: number;
  roadColor: number;
  hillColor: number;
  waterColor: number;
  isNight: boolean;
  rewardHatId: string;
  rewardHatName: string;
  rewardHatDesc: string;
}

export interface SpaceDef {
  id: number;
  districtId: DistrictId;
  title: string;
  shortTitle: string;
  url: string;
  skillBadge: string;
  gradeLabel: string;
  gradeTiers: GradeTier[];
  playerDescription: string;
  concept: string;
  accentColor: string;
  roofColor: string;
  wallColor: string;
  accessory: AccessoryKind;
  animKind: BuildingAnimKind;
  stickerEmoji: string;
  worldX: number;
  worldY: number;
}

export interface RareHatDef {
  id: string;
  districtId: DistrictId;
  name: string;
  description: string;
  color: string;
  accent: string;
  icon: string;
}

export interface AvatarConfig {
  presetId: string;
  name: string;
  skinColor: string;
  hairColor: string;
  hairStyle: 'bob' | 'curly' | 'spiky' | 'pigtails';
  coatColor: string;
  shirtColor: string;
  equippedRareHat: string | null;
}

export interface SaveData {
  schemaVersion: number;
  visitedSpaces: number[];
  unlockedHats: string[];
  lastDistrictId: DistrictId;
  lastCameraX: number;
  lastCameraY: number;
  lastZoom: number;
  avatar: AvatarConfig;
  tutorialSeen: boolean;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    visitedCount: number;
    totalSpaces: number;
    activeDistrict: DistrictId;
    selectedSpaceId: number | null;
    iframeOpen: boolean;
    player: { x: number; y: number; dragging: boolean };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  jumpToDistrict(districtId: DistrictId): void;
  openSpace(spaceId: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
