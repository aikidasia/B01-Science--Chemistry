import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { AudioManager } from './audio';
import { HudController } from './hud';
import { DEFAULT_SAVE, loadSave, persistSave, registerAutoSave } from './platform';
import { BootScene } from './scenes/BootScene';
import { WorldScene } from './scenes/WorldScene';
import { AmendmentId, GameHandle, RegionConfig, SaveData } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => any } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function bootstrap(): Promise<void> {
  try {
    await Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((r) => setTimeout(r, 800)),
    ]);
  } catch {
    // Continue if font readiness throws
  }

  const bus = new EventEmitter();
  const saveData: SaveData = { ...DEFAULT_SAVE, completedRegions: [], badges: [] };
  const audio = new AudioManager(false);
  const hud = new HudController(bus);
  const worldScene = new WorldScene();

  const onSaveChanged = () => {
    void persistSave(saveData);
  };

  worldScene.configure(bus, audio, saveData, onSaveChanged);

  // Hydrate persistent save asynchronously without blocking boot
  loadSave().then((loaded) => {
    Object.assign(saveData, loaded);
    audio.setMuted(saveData.muted);
    if (worldScene.scene?.isActive()) {
      worldScene.emitHud();
    }
  });

  registerAutoSave(() => saveData);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#24473d',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [BootScene, worldScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Wire HUD <-> World events
  bus.on('world:hud', (snap) => hud.update(snap));
  bus.on('world:banner', (msg: string) => hud.showBanner(msg));
  bus.on(
    'world:regionComplete',
    (payload: { region: RegionConfig; hasNext: boolean }) => {
      hud.showRegionComplete(payload.region, payload.hasNext);
    }
  );

  bus.on('ui:start', () => worldScene.startGame());
  bus.on('ui:selectRegion', (idx: number) => worldScene.selectRegion(idx));
  bus.on('ui:dip', () => worldScene.dipNearest());
  bus.on('ui:amend', (id: AmendmentId) => worldScene.applyAmendment(id));
  bus.on('ui:toggleMute', () => {
    saveData.muted = audio.toggleMute();
    onSaveChanged();
    worldScene.emitHud();
  });

  // Expose deterministic window.game handle for playtesting & inspection
  const handle: GameHandle = {
    get state() {
      const snap = worldScene.getHudSnapshot();
      return {
        screen: snap.screen,
        score: snap.score,
        lives: 3,
        regionIndex: snap.regionIndex,
        regionName: snap.regionName,
        restoredSpots: snap.restoredCount,
        totalSpots: snap.totalSpots,
        hasDroppers: snap.hasDroppers,
        hasDigitalMeter: snap.hasDigitalMeter,
        player: worldScene.getPlayerDebug(),
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      for (let i = 0; i < steps; i++) {
        worldScene.stepSimulation(1 / 60);
      }
    },
    pause() {
      game.scene.pause('WorldScene');
    },
    resume() {
      game.scene.resume('WorldScene');
    },
    startGame(regionIndex?: number) {
      worldScene.startGame(regionIndex);
    },
    selectRegion(regionIndex: number) {
      worldScene.selectRegion(regionIndex);
    },
    dipNearest() {
      return worldScene.dipNearest();
    },
    applyAmendment(id: AmendmentId) {
      return worldScene.applyAmendment(id);
    },
  };

  window.game = handle;
}

void bootstrap();
