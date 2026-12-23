import Phaser from 'phaser';
import type { ControlInputs, GameHandle } from './types';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { GameScene } from './scenes/GameScene';
import { ResultScene } from './scenes/ResultScene';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (name: string) => any } })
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

let phaserGame: Phaser.Game | null = null;

const gameHandle: GameHandle = {
  state: {
    screen: 'title',
    score: 0,
    lives: 1,
    distanceM: 0,
    fuel: 100,
    tempEnvK: 350,
    volumeM3: 117,
    pressureKPa: 155,
    valveTier: 1,
    paused: false,
    player: { x: 180, y: 340, vx: 0, vy: 0 },
  },

  sim(seconds: number): void {
    if (!phaserGame) return;
    const activeGame = phaserGame.scene.getScene('GameScene') as GameScene | null;
    if (activeGame && activeGame.scene.isActive()) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-6) {
        const dt = Math.min(step, remaining);
        activeGame.stepSimulation(dt);
        remaining -= dt;
      }
    }
  },

  pause(): void {
    const activeGame = phaserGame?.scene.getScene('GameScene') as GameScene | null;
    if (activeGame && activeGame.scene.isActive()) {
      activeGame.setPaused(true);
    }
  },

  resume(): void {
    const activeGame = phaserGame?.scene.getScene('GameScene') as GameScene | null;
    if (activeGame && activeGame.scene.isActive()) {
      activeGame.setPaused(false);
    }
  },

  setInputs(inputs: Partial<ControlInputs>): void {
    const activeGame = phaserGame?.scene.getScene('GameScene') as GameScene | null;
    if (activeGame && activeGame.scene.isActive()) {
      activeGame.setSyntheticInputs(inputs);
    }
  },

  startRun(): void {
    const title = phaserGame?.scene.getScene('TitleScene') as TitleScene | null;
    if (title && title.scene.isActive()) {
      title.launchGame();
    }
  },

  restart(): void {
    if (!phaserGame) return;
    phaserGame.scene.start('GameScene');
  },
};

export function updateWindowGameState(partial: Partial<GameHandle['state']>): void {
  Object.assign(gameHandle.state, partial);
}

window.game = gameHandle;

function bootGame(): void {
  const container = document.getElementById('game-container') ?? document.body;

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#223042',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: (game: Phaser.Game) => {
        enableTileSpriteHardwareRepeat(game);
        game.canvas?.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      },
    },
    scene: [BootScene, TitleScene, GameScene, ResultScene],
  };

  phaserGame = new Phaser.Game(config);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootGame, { once: true });
} else {
  bootGame();
}
