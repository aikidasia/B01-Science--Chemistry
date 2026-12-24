import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { WorldScene } from './scenes/WorldScene';
import { OverlayUI } from './ui/OverlayUI';
import { AudioSystem } from './systems/audio';
import { StorageSystem } from './systems/storage';
import type { AvatarConfig, DistrictId, GradeTier, SpaceDef } from './types';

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
  // Wait for bundled OFL fonts before creating canvas text
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const eventsBus = new EventEmitter();
  const storage = new StorageSystem();
  const saveData = await storage.init();

  const audio = new AudioSystem();
  audio.setMuted(saveData.muted);
  void audio.preload();

  const ui = new OverlayUI(eventsBus, audio, {
    visitedSpaces: saveData.visitedSpaces,
    unlockedHats: saveData.unlockedHats,
    avatar: saveData.avatar,
    activeDistrict: saveData.lastDistrictId,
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
    eventsBus,
    audio,
    avatar: saveData.avatar,
    visitedSpaces: saveData.visitedSpaces,
    initialDistrict: saveData.lastDistrictId,
    initialCameraX: saveData.lastCameraX,
    initialCameraY: saveData.lastCameraY,
    initialZoom: saveData.lastZoom,
  });

  // Expose deterministic window.game handle
  let screenState: 'title' | 'playing' | 'gameover' = 'title';
  let selectedSpaceId: number | null = null;

  const syncWindowGame = (): void => {
    const isActive = Boolean(worldScene.scene?.isActive?.() && worldScene.cameras?.main);
    const camSnap = isActive
      ? worldScene.getCameraSnapshot()
      : { x: saveData.lastCameraX, y: saveData.lastCameraY, zoom: saveData.lastZoom, districtId: saveData.lastDistrictId };
    const playerSnap = isActive
      ? worldScene.getPlayerSnapshot()
      : { x: 420, y: 665, dragging: false };
    const cur = storage.getData();

    window.game = {
      state: {
        screen: screenState,
        score: cur.visitedSpaces.length * 100,
        visitedCount: cur.visitedSpaces.length,
        totalSpaces: 50,
        activeDistrict: camSnap.districtId,
        selectedSpaceId,
        iframeOpen: ui.isIframeOpen(),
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
        worldScene.moveAvatarToSpace(spaceId, true);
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
    syncWindowGame();
  });

  eventsBus.on('game-started', () => {
    screenState = 'playing';
    ui.showTutorialIfNeeded(storage.getData().tutorialSeen);
    storage.startAutoSave(() => {
      const snap = worldScene.getCameraSnapshot();
      return {
        lastDistrictId: snap.districtId,
        lastCameraX: snap.x,
        lastCameraY: snap.y,
        lastZoom: snap.zoom,
      };
    });
    syncWindowGame();
  });

  eventsBus.on('tutorial-dismissed', () => {
    storage.update({ tutorialSeen: true });
    void storage.persist();
  });

  eventsBus.on('district-jump', (districtId: DistrictId) => {
    worldScene.jumpToDistrict(districtId);
    storage.update({ lastDistrictId: districtId });
    void storage.persist();
    syncWindowGame();
  });

  eventsBus.on('district-changed', (districtId: DistrictId) => {
    ui.setActiveDistrict(districtId);
    storage.update({ lastDistrictId: districtId });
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

  eventsBus.on('space-visited', (spaceId: number) => {
    worldScene.markSpaceVisited(spaceId);
    const cur = storage.getData();
    if (!cur.visitedSpaces.includes(spaceId)) {
      storage.update({ visitedSpaces: [...cur.visitedSpaces, spaceId] });
      void storage.persist();
    }
    syncWindowGame();
  });

  eventsBus.on('hat-unlocked', (hatId: string) => {
    const cur = storage.getData();
    if (!cur.unlockedHats.includes(hatId)) {
      storage.update({ unlockedHats: [...cur.unlockedHats, hatId] });
      void storage.persist();
    }
  });

  eventsBus.on('avatar-updated', (config: AvatarConfig) => {
    worldScene.updateAvatarConfig(config);
    storage.update({ avatar: config });
    void storage.persist();
  });

  eventsBus.on('grade-filter-changed', (tier: GradeTier | 'all') => {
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
}

void bootstrap();
