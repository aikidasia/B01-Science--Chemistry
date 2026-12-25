import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { AvatarConfig, DistrictId, RegionId, RegionProgressState, SaveData } from '../types';

const STORAGE_KEY = 'tobo_world_explorer_save_v2';
const LEGACY_STORAGE_KEY = 'chemistry_world_r01_save';

export const DEFAULT_AVATAR: AvatarConfig = {
  presetId: 'maya',
  name: 'Maya',
  skinColor: '#F4C29F',
  hairColor: '#5B3A29',
  hairStyle: 'bob',
  coatColor: '#FFFFFF',
  shirtColor: '#2EC4B6',
  equippedRareHat: null,
};

function createDefaultRegionProgress(): RegionProgressState {
  return {
    visitedSpaces: [],
    unlockedHats: [],
    lastDistrictId: 1,
    lastCameraX: 720,
    lastCameraY: 540,
    lastZoom: 0.92,
  };
}

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 30,
  activeRegion: 'chemistry',
  regions: {
    chemistry: createDefaultRegionProgress(),
    physics: createDefaultRegionProgress(),
    earth_space: createDefaultRegionProgress(),
    biology: createDefaultRegionProgress(),
    math_elementary: createDefaultRegionProgress(),
    math_prealgebra: createDefaultRegionProgress(),
    math_highschool: createDefaultRegionProgress(),
    history: createDefaultRegionProgress(),
    us_history: createDefaultRegionProgress(),
    civics_econ_geo: createDefaultRegionProgress(),
    ela_storybook: createDefaultRegionProgress(),
    ela_syntax: createDefaultRegionProgress(),
    ela_rhetoric: createDefaultRegionProgress(),
    fintech_cs_stem: createDefaultRegionProgress(),
    human_immune: createDefaultRegionProgress(),
    origin_ecology: createDefaultRegionProgress(),
    black_holes_space: createDefaultRegionProgress(),
    futurism_science: createDefaultRegionProgress(),
    cs_ai_engineering: createDefaultRegionProgress(),
    anatomy_astronomy_earth: createDefaultRegionProgress(),
    mind_society_media: createDefaultRegionProgress(),
    econ_science_history: createDefaultRegionProgress(),
    inner_solar_system: createDefaultRegionProgress(),
    outer_solar_system: createDefaultRegionProgress(),
    exoplanets_alien_worlds: createDefaultRegionProgress(),
    deep_cosmos_toe: createDefaultRegionProgress(),
    bronze_age_medieval: createDefaultRegionProgress(),
    global_medieval_empires: createDefaultRegionProgress(),
    early_modern_empires: createDefaultRegionProgress(),
    industrial_grand_strategy: createDefaultRegionProgress(),
  },
  avatar: { ...DEFAULT_AVATAR },
  tutorialSeen: false,
  muted: false,
};

function readWebStorage(key: string): Record<string, unknown> | null {
  try {
    const raw = window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function writeWebStorage(data: SaveData): void {
  const serialized = JSON.stringify(data);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Sandboxed iframe or private mode — ignore
  }
  try {
    window.sessionStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Sandboxed iframe or private mode — ignore
  }
}

function hydrateRegionProgress(
  raw: Partial<RegionProgressState> | null | undefined,
  minId: number,
  maxId: number
): RegionProgressState {
  if (!raw || typeof raw !== 'object') {
    return createDefaultRegionProgress();
  }
  const visited = Array.isArray(raw.visitedSpaces)
    ? Array.from(
        new Set(raw.visitedSpaces.filter((n) => Number.isInteger(n) && n >= minId && n <= maxId))
      )
    : [];
  const hats = Array.isArray(raw.unlockedHats)
    ? Array.from(new Set(raw.unlockedHats.filter((s): s is string => typeof s === 'string')))
    : [];
  const district =
    Number.isInteger(raw.lastDistrictId) &&
    (raw.lastDistrictId as number) >= 1 &&
    (raw.lastDistrictId as number) <= 8
      ? (raw.lastDistrictId as DistrictId)
      : 1;
  return {
    visitedSpaces: visited,
    unlockedHats: hats,
    lastDistrictId: district,
    lastCameraX: Number.isFinite(raw.lastCameraX) ? (raw.lastCameraX as number) : 720,
    lastCameraY: Number.isFinite(raw.lastCameraY) ? (raw.lastCameraY as number) : 540,
    lastZoom:
      Number.isFinite(raw.lastZoom) && (raw.lastZoom as number) >= 0.5 && (raw.lastZoom as number) <= 1.6
        ? (raw.lastZoom as number)
        : 0.92,
  };
}

function hydrateSave(raw: Record<string, unknown> | null | undefined): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }

  // Migrate v1 single-region save if encountered
  const isLegacyV1 = !raw.regions && Array.isArray(raw.visitedSpaces);
  const regionsObj = raw.regions as Record<string, Partial<RegionProgressState>> | undefined;
  const chemRaw = isLegacyV1 ? (raw as Partial<RegionProgressState>) : (regionsObj?.chemistry ?? null);
  const physRaw = isLegacyV1 ? null : (regionsObj?.physics ?? null);
  const esRaw = isLegacyV1 ? null : (regionsObj?.earth_space ?? null);
  const bioRaw = isLegacyV1 ? null : (regionsObj?.biology ?? null);
  const mathRaw = isLegacyV1 ? null : (regionsObj?.math_elementary ?? null);
  const preAlgRaw = isLegacyV1 ? null : (regionsObj?.math_prealgebra ?? null);
  const hsRaw = isLegacyV1 ? null : (regionsObj?.math_highschool ?? null);
  const histRaw = isLegacyV1 ? null : (regionsObj?.history ?? null);
  const usHistRaw = isLegacyV1 ? null : (regionsObj?.us_history ?? null);
  const civicsRaw = isLegacyV1 ? null : (regionsObj?.civics_econ_geo ?? null);
  const elaRaw = isLegacyV1 ? null : (regionsObj?.ela_storybook ?? null);
  const elaSyntaxRaw = isLegacyV1 ? null : (regionsObj?.ela_syntax ?? null);
  const elaRhetoricRaw = isLegacyV1 ? null : (regionsObj?.ela_rhetoric ?? null);
  const fintechRaw = isLegacyV1 ? null : (regionsObj?.fintech_cs_stem ?? null);
  const humanImmuneRaw = isLegacyV1 ? null : (regionsObj?.human_immune ?? null);
  const originEcologyRaw = isLegacyV1 ? null : (regionsObj?.origin_ecology ?? null);
  const blackHolesSpaceRaw = isLegacyV1 ? null : (regionsObj?.black_holes_space ?? null);
  const futurismScienceRaw = isLegacyV1 ? null : (regionsObj?.futurism_science ?? null);
  const csAiEngineeringRaw = isLegacyV1 ? null : (regionsObj?.cs_ai_engineering ?? null);
  const anatomyAstronomyEarthRaw = isLegacyV1 ? null : (regionsObj?.anatomy_astronomy_earth ?? null);
  const mindSocietyMediaRaw = isLegacyV1 ? null : (regionsObj?.mind_society_media ?? null);
  const econScienceHistoryRaw = isLegacyV1 ? null : (regionsObj?.econ_science_history ?? null);
  const innerSolarSystemRaw = isLegacyV1 ? null : (regionsObj?.inner_solar_system ?? null);
  const outerSolarSystemRaw = isLegacyV1 ? null : (regionsObj?.outer_solar_system ?? null);
  const exoplanetsAlienWorldsRaw = isLegacyV1 ? null : (regionsObj?.exoplanets_alien_worlds ?? null);
  const deepCosmosToeRaw = isLegacyV1 ? null : (regionsObj?.deep_cosmos_toe ?? null);
  const bronzeAgeMedievalRaw = isLegacyV1 ? null : (regionsObj?.bronze_age_medieval ?? null);
  const globalMedievalEmpiresRaw = isLegacyV1 ? null : (regionsObj?.global_medieval_empires ?? null);
  const earlyModernEmpiresRaw = isLegacyV1 ? null : (regionsObj?.early_modern_empires ?? null);
  const industrialGrandStrategyRaw = isLegacyV1 ? null : (regionsObj?.industrial_grand_strategy ?? null);

  const chemistry = hydrateRegionProgress(chemRaw, 1, 50);
  const physics = hydrateRegionProgress(physRaw, 51, 100);
  const earth_space = hydrateRegionProgress(esRaw, 101, 150);
  const biology = hydrateRegionProgress(bioRaw, 151, 200);
  const math_elementary = hydrateRegionProgress(mathRaw, 201, 250);
  const math_prealgebra = hydrateRegionProgress(preAlgRaw, 251, 300);
  const math_highschool = hydrateRegionProgress(hsRaw, 301, 350);
  const history = hydrateRegionProgress(histRaw, 351, 400);
  const us_history = hydrateRegionProgress(usHistRaw, 401, 450);
  const civics_econ_geo = hydrateRegionProgress(civicsRaw, 451, 500);
  const ela_storybook = hydrateRegionProgress(elaRaw, 501, 550);
  const ela_syntax = hydrateRegionProgress(elaSyntaxRaw, 551, 600);
  const ela_rhetoric = hydrateRegionProgress(elaRhetoricRaw, 601, 650);
  const fintech_cs_stem = hydrateRegionProgress(fintechRaw, 651, 700);
  const human_immune = hydrateRegionProgress(humanImmuneRaw, 701, 750);
  const origin_ecology = hydrateRegionProgress(originEcologyRaw, 751, 800);
  const black_holes_space = hydrateRegionProgress(blackHolesSpaceRaw, 801, 850);
  const futurism_science = hydrateRegionProgress(futurismScienceRaw, 851, 900);
  const cs_ai_engineering = hydrateRegionProgress(csAiEngineeringRaw, 901, 950);
  const anatomy_astronomy_earth = hydrateRegionProgress(anatomyAstronomyEarthRaw, 951, 1000);
  const mind_society_media = hydrateRegionProgress(mindSocietyMediaRaw, 1001, 1050);
  const econ_science_history = hydrateRegionProgress(econScienceHistoryRaw, 1051, 1100);
  const inner_solar_system = hydrateRegionProgress(innerSolarSystemRaw, 1101, 1150);
  const outer_solar_system = hydrateRegionProgress(outerSolarSystemRaw, 1151, 1200);
  const exoplanets_alien_worlds = hydrateRegionProgress(exoplanetsAlienWorldsRaw, 1201, 1250);
  const deep_cosmos_toe = hydrateRegionProgress(deepCosmosToeRaw, 1251, 1300);
  const bronze_age_medieval = hydrateRegionProgress(bronzeAgeMedievalRaw, 1301, 1350);
  const global_medieval_empires = hydrateRegionProgress(globalMedievalEmpiresRaw, 1351, 1400);
  const early_modern_empires = hydrateRegionProgress(earlyModernEmpiresRaw, 1401, 1450);
  const industrial_grand_strategy = hydrateRegionProgress(industrialGrandStrategyRaw, 1451, 1500);
  const allUnlockedHats = [
    ...chemistry.unlockedHats,
    ...physics.unlockedHats,
    ...earth_space.unlockedHats,
    ...biology.unlockedHats,
    ...math_elementary.unlockedHats,
    ...math_prealgebra.unlockedHats,
    ...math_highschool.unlockedHats,
    ...history.unlockedHats,
    ...us_history.unlockedHats,
    ...civics_econ_geo.unlockedHats,
    ...ela_storybook.unlockedHats,
    ...ela_syntax.unlockedHats,
    ...ela_rhetoric.unlockedHats,
    ...fintech_cs_stem.unlockedHats,
    ...human_immune.unlockedHats,
    ...origin_ecology.unlockedHats,
    ...black_holes_space.unlockedHats,
    ...futurism_science.unlockedHats,
    ...cs_ai_engineering.unlockedHats,
    ...anatomy_astronomy_earth.unlockedHats,
    ...mind_society_media.unlockedHats,
    ...econ_science_history.unlockedHats,
    ...inner_solar_system.unlockedHats,
    ...outer_solar_system.unlockedHats,
    ...exoplanets_alien_worlds.unlockedHats,
    ...deep_cosmos_toe.unlockedHats,
    ...bronze_age_medieval.unlockedHats,
    ...global_medieval_empires.unlockedHats,
    ...early_modern_empires.unlockedHats,
    ...industrial_grand_strategy.unlockedHats,
  ];

  const activeRegion: RegionId =
    raw.activeRegion === 'industrial_grand_strategy'
      ? 'industrial_grand_strategy'
      : raw.activeRegion === 'early_modern_empires'
      ? 'early_modern_empires'
      : raw.activeRegion === 'global_medieval_empires'
      ? 'global_medieval_empires'
      : raw.activeRegion === 'bronze_age_medieval'
      ? 'bronze_age_medieval'
      : raw.activeRegion === 'deep_cosmos_toe'
      ? 'deep_cosmos_toe'
      : raw.activeRegion === 'exoplanets_alien_worlds'
      ? 'exoplanets_alien_worlds'
      : raw.activeRegion === 'outer_solar_system'
      ? 'outer_solar_system'
      : raw.activeRegion === 'inner_solar_system'
      ? 'inner_solar_system'
      : raw.activeRegion === 'econ_science_history'
      ? 'econ_science_history'
      : raw.activeRegion === 'mind_society_media'
      ? 'mind_society_media'
      : raw.activeRegion === 'anatomy_astronomy_earth'
        ? 'anatomy_astronomy_earth'
        : raw.activeRegion === 'cs_ai_engineering'
          ? 'cs_ai_engineering'
          : raw.activeRegion === 'futurism_science'
            ? 'futurism_science'
            : raw.activeRegion === 'black_holes_space'
              ? 'black_holes_space'
              : raw.activeRegion === 'origin_ecology'
                ? 'origin_ecology'
                : raw.activeRegion === 'human_immune'
                  ? 'human_immune'
                  : raw.activeRegion === 'fintech_cs_stem'
                    ? 'fintech_cs_stem'
                    : raw.activeRegion === 'ela_rhetoric'
                      ? 'ela_rhetoric'
                      : raw.activeRegion === 'ela_syntax'
                        ? 'ela_syntax'
                        : raw.activeRegion === 'ela_storybook'
                          ? 'ela_storybook'
                          : raw.activeRegion === 'civics_econ_geo'
                            ? 'civics_econ_geo'
                            : raw.activeRegion === 'us_history'
                              ? 'us_history'
                              : raw.activeRegion === 'history'
                                ? 'history'
                                : raw.activeRegion === 'math_highschool'
                                  ? 'math_highschool'
                                  : raw.activeRegion === 'math_prealgebra'
                                    ? 'math_prealgebra'
                                    : raw.activeRegion === 'math_elementary'
                                      ? 'math_elementary'
                                      : raw.activeRegion === 'biology'
                                        ? 'biology'
                                        : raw.activeRegion === 'earth_space'
                                          ? 'earth_space'
                                          : raw.activeRegion === 'physics'
                                            ? 'physics'
                                            : 'chemistry';

  const avatarRaw: Partial<AvatarConfig> =
    raw.avatar && typeof raw.avatar === 'object' ? (raw.avatar as Partial<AvatarConfig>) : {};
  const avatar: AvatarConfig = {
    ...DEFAULT_AVATAR,
    ...avatarRaw,
    equippedRareHat:
      typeof avatarRaw.equippedRareHat === 'string' && allUnlockedHats.includes(avatarRaw.equippedRareHat)
        ? avatarRaw.equippedRareHat
        : null,
  };

  return {
    schemaVersion: 30,
    activeRegion,
    regions: {
      chemistry,
      physics,
      earth_space,
      biology,
      math_elementary,
      math_prealgebra,
      math_highschool,
      history,
      us_history,
      civics_econ_geo,
      ela_storybook,
      ela_syntax,
      ela_rhetoric,
      fintech_cs_stem,
      human_immune,
      origin_ecology,
      black_holes_space,
      futurism_science,
      cs_ai_engineering,
      anatomy_astronomy_earth,
      mind_society_media,
      econ_science_history,
      inner_solar_system,
      outer_solar_system,
      exoplanets_alien_worlds,
      deep_cosmos_toe,
      bronze_age_medieval,
      global_medieval_empires,
      early_modern_empires,
      industrial_grand_strategy,
    },
    avatar,
    tutorialSeen: Boolean(raw.tutorialSeen),
    muted: Boolean(raw.muted),
  };
}

export class StorageSystem {
  private data: SaveData = structuredClone(DEFAULT_SAVE);
  private unsubscribeAutoSave: (() => void) | null = null;

  async init(): Promise<SaveData> {
    let loaded: Record<string, unknown> | null = null;
    try {
      loaded = await loadState<Record<string, unknown> | null>(STORAGE_KEY, null);
    } catch {
      loaded = null;
    }
    if (!loaded) {
      loaded = readWebStorage(STORAGE_KEY);
    }
    if (!loaded) {
      try {
        loaded = await loadState<Record<string, unknown> | null>(LEGACY_STORAGE_KEY, null);
      } catch {
        loaded = null;
      }
      if (!loaded) {
        loaded = readWebStorage(LEGACY_STORAGE_KEY);
      }
    }
    this.data = hydrateSave(loaded);
    return this.data;
  }

  getData(): SaveData {
    return this.data;
  }

  getRegionProgress(regionId: RegionId): RegionProgressState {
    return this.data.regions[regionId];
  }

  getAllUnlockedHats(): string[] {
    return Array.from(
      new Set([
        ...this.data.regions.chemistry.unlockedHats,
        ...this.data.regions.physics.unlockedHats,
        ...this.data.regions.earth_space.unlockedHats,
        ...this.data.regions.biology.unlockedHats,
        ...this.data.regions.math_elementary.unlockedHats,
        ...this.data.regions.math_prealgebra.unlockedHats,
        ...this.data.regions.math_highschool.unlockedHats,
        ...this.data.regions.history.unlockedHats,
        ...this.data.regions.us_history.unlockedHats,
        ...this.data.regions.civics_econ_geo.unlockedHats,
        ...this.data.regions.ela_storybook.unlockedHats,
        ...this.data.regions.ela_syntax.unlockedHats,
        ...this.data.regions.ela_rhetoric.unlockedHats,
        ...this.data.regions.fintech_cs_stem.unlockedHats,
        ...this.data.regions.human_immune.unlockedHats,
        ...this.data.regions.origin_ecology.unlockedHats,
        ...this.data.regions.black_holes_space.unlockedHats,
        ...this.data.regions.futurism_science.unlockedHats,
        ...this.data.regions.cs_ai_engineering.unlockedHats,
        ...this.data.regions.anatomy_astronomy_earth.unlockedHats,
        ...this.data.regions.mind_society_media.unlockedHats,
        ...this.data.regions.econ_science_history.unlockedHats,
        ...this.data.regions.inner_solar_system.unlockedHats,
        ...this.data.regions.outer_solar_system.unlockedHats,
        ...this.data.regions.exoplanets_alien_worlds.unlockedHats,
        ...this.data.regions.deep_cosmos_toe.unlockedHats,
        ...this.data.regions.bronze_age_medieval.unlockedHats,
        ...this.data.regions.global_medieval_empires.unlockedHats,
        ...this.data.regions.early_modern_empires.unlockedHats,
        ...this.data.regions.industrial_grand_strategy.unlockedHats,
      ])
    );
  }

  getTotalVisitedCount(): number {
    return (
      this.data.regions.chemistry.visitedSpaces.length +
      this.data.regions.physics.visitedSpaces.length +
      this.data.regions.earth_space.visitedSpaces.length +
      this.data.regions.biology.visitedSpaces.length +
      this.data.regions.math_elementary.visitedSpaces.length +
      this.data.regions.math_prealgebra.visitedSpaces.length +
      this.data.regions.math_highschool.visitedSpaces.length +
      this.data.regions.history.visitedSpaces.length +
      this.data.regions.us_history.visitedSpaces.length +
      this.data.regions.civics_econ_geo.visitedSpaces.length +
      this.data.regions.ela_storybook.visitedSpaces.length +
      this.data.regions.ela_syntax.visitedSpaces.length +
      this.data.regions.ela_rhetoric.visitedSpaces.length +
      this.data.regions.fintech_cs_stem.visitedSpaces.length +
      this.data.regions.human_immune.visitedSpaces.length +
      this.data.regions.origin_ecology.visitedSpaces.length +
      this.data.regions.black_holes_space.visitedSpaces.length +
      this.data.regions.futurism_science.visitedSpaces.length +
      this.data.regions.cs_ai_engineering.visitedSpaces.length +
      this.data.regions.anatomy_astronomy_earth.visitedSpaces.length +
      this.data.regions.mind_society_media.visitedSpaces.length +
      this.data.regions.econ_science_history.visitedSpaces.length +
      this.data.regions.inner_solar_system.visitedSpaces.length +
      this.data.regions.outer_solar_system.visitedSpaces.length +
      this.data.regions.exoplanets_alien_worlds.visitedSpaces.length +
      this.data.regions.deep_cosmos_toe.visitedSpaces.length +
      this.data.regions.bronze_age_medieval.visitedSpaces.length +
      this.data.regions.global_medieval_empires.visitedSpaces.length +
      this.data.regions.early_modern_empires.visitedSpaces.length +
      this.data.regions.industrial_grand_strategy.visitedSpaces.length
    );
  }

  update(patch: Partial<SaveData>): void {
    this.data = {
      ...this.data,
      ...patch,
    };
  }

  updateRegion(regionId: RegionId, patch: Partial<RegionProgressState>): void {
    this.data = {
      ...this.data,
      regions: {
        ...this.data.regions,
        [regionId]: {
          ...this.data.regions[regionId],
          ...patch,
        },
      },
    };
  }

  async persist(): Promise<void> {
    writeWebStorage(this.data);
    try {
      await saveState(STORAGE_KEY, this.data);
    } catch {
      // Fallback already written
    }
  }

  startAutoSave(snapshotFn: () => { regionId: RegionId; progress: Partial<RegionProgressState> }): void {
    this.stopAutoSave();
    this.unsubscribeAutoSave = registerAutoSave(
      () => {
        const snap = snapshotFn();
        this.updateRegion(snap.regionId, snap.progress);
        writeWebStorage(this.data);
        return { [STORAGE_KEY]: this.data };
      },
      { intervalMs: 10000 }
    );
  }

  stopAutoSave(): void {
    if (this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave();
      this.unsubscribeAutoSave = null;
    }
  }
}
