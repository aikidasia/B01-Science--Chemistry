import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { WorldScene } from './scenes/WorldScene';
import { OverlayUI } from './ui/OverlayUI';
import { AudioSystem } from './systems/audio';
import { StorageSystem } from './systems/storage';
import {
  REGION_LIST,
  getDistrictById,
  getRegionForSpaceId,
  getSpaceById,
  getSpacesInDistrict,
} from './data/regions';
import type { AvatarConfig, DistrictId, GradeTier, MasterPassportTab, RegionId, SpaceDef } from './types';

(globalThis as unknown as { Phaser?: typeof Phaser }).Phaser ??= Phaser;

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (name: string) => Record<string, unknown> } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as
    | { _renderOptions?: { wrapFrame?: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run?: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
        frame?: {
          source?: { glTexture?: { wrapS?: number; wrapT?: number } };
          u0: number;
          v0: number;
          u1: number;
          v1: number;
        };
        uvMatrix?: { quad: number[] };
      }
    | undefined;
  if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx: unknown, go: { isCropped?: boolean }, el: unknown) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f?.u0 === 0 &&
      f?.v0 === 1 &&
      f?.u1 === 1 &&
      f?.v1 === 0;
    if (submitter._renderOptions) {
      submitter._renderOptions.wrapFrame = !hwRepeat;
    }
    if (hwRepeat && this.uvMatrix) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const eventsBus = new EventEmitter();
  const storage = new StorageSystem();
  const saveData = await storage.init();

  // Reconcile any completed districts from persisted storage so earned outfits are immediately unlocked
  let reconciledAnyHat = false;
  for (const reg of REGION_LIST) {
    const regProg = storage.getRegionProgress(reg.id);
    const visitedSet = new Set(regProg.visitedSpaces);
    const missingHats: string[] = [];
    for (const dist of reg.districts) {
      const distSpaces = getSpacesInDistrict(reg.id, dist.id);
      if (
        distSpaces.length > 0 &&
        distSpaces.every((s) => visitedSet.has(s.id)) &&
        !regProg.unlockedHats.includes(dist.rewardHatId)
      ) {
        missingHats.push(dist.rewardHatId);
      }
    }
    if (missingHats.length > 0) {
      storage.updateRegion(reg.id, {
        unlockedHats: Array.from(new Set([...regProg.unlockedHats, ...missingHats])),
      });
      reconciledAnyHat = true;
    }
  }
  if (reconciledAnyHat) {
    void storage.persist();
  }

  const audio = new AudioSystem();
  audio.setMuted(saveData.muted);
  void audio.preload();

  let activeRegionId: RegionId = saveData.activeRegion;
  let activeGradeFilter: GradeTier | 'all' = 'all';
  const initialProgress = storage.getRegionProgress(activeRegionId);

  const ui = new OverlayUI(eventsBus, audio, {
    activeRegion: activeRegionId,
    visitedByRegion: {
      chemistry: saveData.regions.chemistry.visitedSpaces,
      physics: saveData.regions.physics.visitedSpaces,
      earth_space: saveData.regions.earth_space.visitedSpaces,
      biology: saveData.regions.biology.visitedSpaces,
      math_elementary: saveData.regions.math_elementary.visitedSpaces,
      math_prealgebra: saveData.regions.math_prealgebra.visitedSpaces,
      math_highschool: saveData.regions.math_highschool.visitedSpaces,
      history: saveData.regions.history.visitedSpaces,
      us_history: saveData.regions.us_history.visitedSpaces,
      civics_econ_geo: saveData.regions.civics_econ_geo.visitedSpaces,
      ela_storybook: saveData.regions.ela_storybook.visitedSpaces,
      ela_syntax: saveData.regions.ela_syntax.visitedSpaces,
      ela_rhetoric: saveData.regions.ela_rhetoric.visitedSpaces,
      fintech_cs_stem: saveData.regions.fintech_cs_stem.visitedSpaces,
      human_immune: saveData.regions.human_immune.visitedSpaces,
      origin_ecology: saveData.regions.origin_ecology.visitedSpaces,
      black_holes_space: saveData.regions.black_holes_space.visitedSpaces,
      futurism_science: saveData.regions.futurism_science.visitedSpaces,
      cs_ai_engineering: saveData.regions.cs_ai_engineering.visitedSpaces,
      anatomy_astronomy_earth: saveData.regions.anatomy_astronomy_earth.visitedSpaces,
      mind_society_media: saveData.regions.mind_society_media.visitedSpaces,
      econ_science_history: saveData.regions.econ_science_history.visitedSpaces,
      inner_solar_system: saveData.regions.inner_solar_system.visitedSpaces,
      outer_solar_system: saveData.regions.outer_solar_system.visitedSpaces,
      exoplanets_alien_worlds: saveData.regions.exoplanets_alien_worlds.visitedSpaces,
      deep_cosmos_toe: saveData.regions.deep_cosmos_toe.visitedSpaces,
      bronze_age_medieval: saveData.regions.bronze_age_medieval.visitedSpaces,
      global_medieval_empires: saveData.regions.global_medieval_empires.visitedSpaces,
      early_modern_empires: saveData.regions.early_modern_empires.visitedSpaces,
      industrial_grand_strategy: saveData.regions.industrial_grand_strategy.visitedSpaces,
    },
    unlockedHats: storage.getAllUnlockedHats(),
    avatar: saveData.avatar,
    activeDistrict: initialProgress.lastDistrictId,
    muted: saveData.muted,
  });

  const worldScene = new WorldScene();
  const container = document.getElementById('game-container')!;

  const phaserConfig: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#bfe6ff',
    antialias: true,
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: '100%',
      height: '100%',
    },
    callbacks: {
      postBoot: (g) => {
        enableTileSpriteHardwareRepeat(g);
        g.canvas?.addEventListener('webglcontextlost', (ev) => {
          ev.preventDefault();
        });
      },
    },
    scene: [],
  };

  const game = new Phaser.Game(phaserConfig);
  game.scene.add('WorldScene', worldScene, true, {
    regionId: activeRegionId,
    eventsBus,
    audio,
    avatar: saveData.avatar,
    visitedSpaces: initialProgress.visitedSpaces,
    initialDistrict: initialProgress.lastDistrictId,
    initialCameraX: initialProgress.lastCameraX,
    initialCameraY: initialProgress.lastCameraY,
    initialZoom: initialProgress.lastZoom,
    initialGradeFilter: activeGradeFilter,
  });

  // Expose deterministic window.game handle
  let screenState: 'title' | 'playing' | 'gameover' = 'title';
  let selectedSpaceId: number | null = null;
  let pendingSpaceJumpId: number | null = null;

  const switchRegion = (
    nextRegionId: RegionId,
    opts?: { districtId?: DistrictId; spaceId?: number }
  ): void => {
    if (nextRegionId === activeRegionId) {
      if (opts?.spaceId !== undefined) {
        worldScene.moveAvatarToSpace(opts.spaceId, true);
        syncWindowGame();
      } else if (opts?.districtId !== undefined) {
        worldScene.jumpToDistrict(opts.districtId);
        ui.setActiveDistrict(opts.districtId);
        storage.updateRegion(activeRegionId, { lastDistrictId: opts.districtId });
        void storage.persist();
        syncWindowGame();
      }
      return;
    }

    // Save current region's camera & district snapshot before leaving
    if (worldScene.scene?.isActive?.() && worldScene.cameras?.main) {
      const snap = worldScene.getCameraSnapshot();
      storage.updateRegion(activeRegionId, {
        lastDistrictId: snap.districtId,
        lastCameraX: snap.x,
        lastCameraY: snap.y,
        lastZoom: snap.zoom,
      });
    }

    activeRegionId = nextRegionId;
    activeGradeFilter = 'all';
    selectedSpaceId = null;
    storage.update({ activeRegion: activeRegionId });
    void storage.persist();

    const nextProgress = storage.getRegionProgress(activeRegionId);
    const curSave = storage.getData();

    let targetDistrict: DistrictId = nextProgress.lastDistrictId;
    let targetCameraX = nextProgress.lastCameraX;
    let targetCameraY = nextProgress.lastCameraY;
    pendingSpaceJumpId = null;

    if (opts?.spaceId !== undefined) {
      const sp = getSpaceById(activeRegionId, opts.spaceId);
      if (sp) {
        targetDistrict = sp.districtId;
        targetCameraX = sp.worldX;
        targetCameraY = sp.worldY;
        pendingSpaceJumpId = sp.id;
      }
    } else if (opts?.districtId !== undefined) {
      const dist = getDistrictById(activeRegionId, opts.districtId);
      targetDistrict = dist.id;
      targetCameraX = (dist.startX + dist.endX) / 2;
    }

    ui.setActiveRegion(activeRegionId, targetDistrict);
    worldScene.scene.restart({
      regionId: activeRegionId,
      eventsBus,
      audio,
      avatar: curSave.avatar,
      visitedSpaces: nextProgress.visitedSpaces,
      initialDistrict: targetDistrict,
      initialCameraX: targetCameraX,
      initialCameraY: targetCameraY,
      initialZoom: nextProgress.lastZoom,
      initialGradeFilter: activeGradeFilter,
    });
    syncWindowGame();
  };

  const syncWindowGame = (): void => {
    const isActive = Boolean(worldScene.scene?.isActive?.() && worldScene.cameras?.main);
    const regProgress = storage.getRegionProgress(activeRegionId);
    const camSnap = isActive
      ? worldScene.getCameraSnapshot()
      : {
          x: regProgress.lastCameraX,
          y: regProgress.lastCameraY,
          zoom: regProgress.lastZoom,
          districtId: regProgress.lastDistrictId,
        };
    const playerSnap = isActive
      ? worldScene.getPlayerSnapshot()
      : { x: 420, y: 665, dragging: false };

    window.game = {
      state: {
        screen: screenState,
        activeRegion: activeRegionId,
        score: storage.getTotalVisitedCount() * 100,
        visitedCount: regProgress.visitedSpaces.length,
        totalSpaces: 50,
        totalVisitedAllRegions: storage.getTotalVisitedCount(),
        activeDistrict: camSnap.districtId,
        selectedSpaceId,
        iframeOpen: ui.isIframeOpen(),
        atlasOpen: ui.isAtlasOpen(),
        masterPassportOpen: ui.isMasterPassportOpen(),
        player: playerSnap,
      },
      sim(seconds: number) {
        if (worldScene.scene?.isActive?.()) {
          worldScene.stepSim(seconds);
        }
        syncWindowGame();
      },
      pause() {
        game.loop.sleep();
      },
      resume() {
        game.loop.wake();
      },
      jumpToDistrict(districtId: DistrictId) {
        worldScene.jumpToDistrict(districtId);
        ui.setActiveDistrict(districtId);
        syncWindowGame();
      },
      openSpace(spaceId: number) {
        const targetRegion: RegionId = getRegionForSpaceId(spaceId).id;
        if (targetRegion !== activeRegionId) {
          switchRegion(targetRegion, { spaceId });
        } else {
          worldScene.moveAvatarToSpace(spaceId, true);
        }
        syncWindowGame();
      },
      switchRegion(regionId: RegionId) {
        switchRegion(regionId);
      },
      openAtlas() {
        ui.openWorldAtlas();
        syncWindowGame();
      },
      closeAtlas() {
        ui.closeWorldAtlas();
        syncWindowGame();
      },
      openMasterPassport(tab?: MasterPassportTab) {
        ui.openMasterPassport(tab);
        syncWindowGame();
      },
      closeMasterPassport() {
        ui.closeMasterPassport();
        syncWindowGame();
      },
    };
  };

  syncWindowGame();

  // Wire Event Bus between WorldScene, OverlayUI, and StorageSystem
  eventsBus.on('world-ready', () => {
    ui.updateZoomLabel(worldScene.getZoom());
    const startBtn = document.getElementById('btn-start-world') as HTMLButtonElement | null;
    if (startBtn) startBtn.disabled = false;
    if (pendingSpaceJumpId !== null) {
      const targetId = pendingSpaceJumpId;
      pendingSpaceJumpId = null;
      worldScene.moveAvatarToSpace(targetId, true);
    }
    syncWindowGame();
  });

  eventsBus.on('game-started', () => {
    screenState = 'playing';
    ui.showTutorialIfNeeded(storage.getData().tutorialSeen);
    storage.startAutoSave(() => {
      const snap = worldScene.getCameraSnapshot();
      return {
        regionId: activeRegionId,
        progress: {
          lastDistrictId: snap.districtId,
          lastCameraX: snap.x,
          lastCameraY: snap.y,
          lastZoom: snap.zoom,
        },
      };
    });
    syncWindowGame();
  });

  eventsBus.on(
    'region-switch-requested',
    (payload: RegionId | { regionId: RegionId; districtId?: DistrictId; spaceId?: number }) => {
      if (typeof payload === 'string') {
        switchRegion(payload);
      } else {
        switchRegion(payload.regionId, {
          districtId: payload.districtId,
          spaceId: payload.spaceId,
        });
      }
    }
  );

  eventsBus.on('tutorial-dismissed', () => {
    storage.update({ tutorialSeen: true });
    void storage.persist();
  });

  eventsBus.on('district-jump', (districtId: DistrictId) => {
    worldScene.jumpToDistrict(districtId);
    storage.updateRegion(activeRegionId, { lastDistrictId: districtId });
    void storage.persist();
    syncWindowGame();
  });

  eventsBus.on('district-changed', (districtId: DistrictId) => {
    ui.setActiveDistrict(districtId);
    storage.updateRegion(activeRegionId, { lastDistrictId: districtId });
    syncWindowGame();
  });

  eventsBus.on('space-jump', (spaceId: number) => {
    worldScene.moveAvatarToSpace(spaceId, true);
    syncWindowGame();
  });

  eventsBus.on('space-selected', (space: SpaceDef) => {
    selectedSpaceId = space.id;
    ui.showSpaceCard(space);
    syncWindowGame();
  });

  eventsBus.on('space-dismissed', () => {
    selectedSpaceId = null;
    ui.hideSpaceCard();
    syncWindowGame();
  });

  eventsBus.on('space-visited', (payload: { regionId: RegionId; spaceId: number }) => {
    const { regionId, spaceId } = payload;
    if (regionId === activeRegionId) {
      worldScene.markSpaceVisited(spaceId);
    }
    const cur = storage.getRegionProgress(regionId);
    if (!cur.visitedSpaces.includes(spaceId)) {
      storage.updateRegion(regionId, { visitedSpaces: [...cur.visitedSpaces, spaceId] });
      void storage.persist();
    }
    syncWindowGame();
  });

  eventsBus.on('hat-unlocked', (payload: { regionId: RegionId; hatId: string }) => {
    const { regionId, hatId } = payload;
    const cur = storage.getRegionProgress(regionId);
    if (!cur.unlockedHats.includes(hatId)) {
      storage.updateRegion(regionId, { unlockedHats: [...cur.unlockedHats, hatId] });
      void storage.persist();
    }
  });

  eventsBus.on('avatar-updated', (config: AvatarConfig) => {
    worldScene.updateAvatarConfig(config);
    storage.update({ avatar: config });
    void storage.persist();
  });

  eventsBus.on('grade-filter-changed', (tier: GradeTier | 'all') => {
    activeGradeFilter = tier;
    worldScene.setGradeFilter(tier);
  });

  eventsBus.on('zoom-step', (delta: number) => {
    worldScene.setZoom(worldScene.getZoom() + delta);
  });

  eventsBus.on('zoom-changed', (zoom: number) => {
    ui.updateZoomLabel(zoom);
  });

  eventsBus.on('mute-changed', (muted: boolean) => {
    storage.update({ muted });
    void storage.persist();
  });

  eventsBus.on('iframe-opened', () => syncWindowGame());
  eventsBus.on('iframe-closed', () => syncWindowGame());
  eventsBus.on('atlas-toggled', () => syncWindowGame());
  eventsBus.on('master-passport-toggled', () => syncWindowGame());
}

void bootstrap();
