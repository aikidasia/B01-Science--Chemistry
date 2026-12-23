import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { FactoryScene } from './scenes/FactoryScene';
import { GameHandle } from './types';

function createGame(): void {
  const container = document.getElementById('game-container') ?? document.body;

  const gameHandle: GameHandle = {
    state: {
      screen: 'title',
      score: 0,
      highScore: 0,
      lives: 3,
      round: 1,
      stars: 0,
      ordersCompleted: 0,
      ordersTarget: 4,
      turboFans: false,
      superCoils: false,
      spurtActive: false,
      jammedCount: 0,
      player: {
        mood: 'idle',
        heatPool: 3,
        cryoPool: 3,
        placedDevices: 0,
      },
    },
    sim(seconds: number) {
      const factory = game.scene.getScene('FactoryScene') as FactoryScene | undefined;
      if (factory && factory.scene.isActive()) {
        factory.stepSim(seconds);
      }
    },
    pause() {
      const factory = game.scene.getScene('FactoryScene') as FactoryScene | undefined;
      if (factory && factory.scene.isActive()) {
        factory.setPaused(true);
      }
    },
    resume() {
      const factory = game.scene.getScene('FactoryScene') as FactoryScene | undefined;
      if (factory && factory.scene.isActive()) {
        factory.setPaused(false);
      }
    },
    triggerSpurt() {
      const factory = game.scene.getScene('FactoryScene') as FactoryScene | undefined;
      if (factory && factory.scene.isActive()) {
        factory.triggerSuperheatedSpurt();
      }
    },
  };

  window.game = gameHandle;

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2b1a12',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      pixelArt: false,
    },
    scene: [BootScene, TitleScene, FactoryScene],
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', createGame, { once: true });
} else {
  createGame();
}
