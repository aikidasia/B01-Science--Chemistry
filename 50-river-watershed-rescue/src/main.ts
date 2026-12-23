import Phaser from 'phaser';
import { RiverScene } from './scenes/RiverScene';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => any } })?.renderNodes;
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

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
  }

  const riverScene = new RiverScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1a3b2e',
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
    scene: [riverScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      const valleySt = riverScene.stations.filter((s) => s.region === 'valley');
      const deltaSt = riverScene.stations.filter((s) => s.region === 'delta');
      return {
        screen: riverScene.screen,
        score: riverScene.score,
        lives: Math.max(0, Math.round(riverScene.watershedHealth / 20)),
        watershedHealth: riverScene.watershedHealth,
        stabilizedValley: valleySt.filter((s) => s.stabilized).length,
        stabilizedDelta: deltaSt.filter((s) => s.stabilized).length,
        deltaUnlocked: riverScene.deltaUnlocked,
        activeRegion: riverScene.activeRegion,
        selectedStationId: riverScene.selectedStationId,
        misplacedCrates: riverScene.getMisplacedCrateCount(),
        inventory: { ...riverScene.inventory },
        player: {
          x: Math.round(riverScene.cameras?.main?.scrollX ?? 0),
          y: Math.round(riverScene.cameras?.main?.scrollY ?? 0),
        },
      };
    },
    sim(seconds: number) {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        riverScene.stepSimulation(step);
      }
    },
    pause() {
      game.scene.pause('RiverScene');
    },
    resume() {
      game.scene.resume('RiverScene');
    },
    startGame() {
      riverScene.startGame();
    },
    selectStation(id: string | null) {
      riverScene.selectStation(id);
    },
    unlockDeltaDebug() {
      riverScene.unlockDeltaRegion();
    },
  };
}

boot();
