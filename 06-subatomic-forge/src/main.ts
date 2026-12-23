import Phaser from 'phaser';
import { TARGET_ATOMS } from './chemistry';
import { getCachedSave } from './platform';
import { BootScene } from './scenes/BootScene';
import { GameOverScene } from './scenes/GameOverScene';
import { GameScene } from './scenes/GameScene';
import { TitleScene } from './scenes/TitleScene';
import { GameHandle, GameStateSnapshot, ParticleType } from './types';

function createGame(): void {
  const container = document.getElementById('game-container');
  const width = container?.clientWidth || window.innerWidth || 1280;
  const height = container?.clientHeight || window.innerHeight || 720;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width,
    height,
    backgroundColor: '#050a12',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [BootScene, TitleScene, GameScene, GameOverScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  const handle: GameHandle = {
    get state(): GameStateSnapshot {
      const save = getCachedSave();
      if (game.scene.isActive('GameScene')) {
        const scene = game.scene.getScene('GameScene') as GameScene;
        return scene.getStateSnapshot();
      }
      if (game.scene.isActive('GameOverScene')) {
        const scene = game.scene.getScene('GameOverScene') as GameOverScene;
        return {
          screen: 'gameover',
          score: scene.getFinalScore(),
          highScore: Math.max(save.highScore, scene.getFinalScore()),
          lives: 0,
          stage: 0,
          totalStages: TARGET_ATOMS.length,
          stability: 0,
          streak: 0,
          victory: scene.getVictory(),
          target: null,
          current: { p: 0, n: 0, e: 0, symbol: '--', mass: 0, charge: 0, isRadioactive: false },
          player: { x: 0, y: 0 },
        };
      }
      return {
        screen: 'title',
        score: 0,
        highScore: save.highScore,
        lives: 1,
        stage: 0,
        totalStages: TARGET_ATOMS.length,
        stability: 100,
        streak: 0,
        victory: false,
        target: null,
        current: { p: 0, n: 0, e: 0, symbol: '--', mass: 0, charge: 0, isRadioactive: false },
        player: { x: 0, y: 0 },
      };
    },

    sim(seconds: number): void {
      if (!game.scene.isActive('GameScene')) return;
      const scene = game.scene.getScene('GameScene') as GameScene;
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(step, remaining);
        scene.stepSimulation(dt);
        remaining -= dt;
      }
    },

    pause(): void {
      if (game.scene.isActive('GameScene')) {
        (game.scene.getScene('GameScene') as GameScene).setPaused(true);
      }
    },

    resume(): void {
      if (game.scene.isActive('GameScene')) {
        (game.scene.getScene('GameScene') as GameScene).setPaused(false);
      }
    },

    startGame(): void {
      if (game.scene.isActive('TitleScene')) {
        (game.scene.getScene('TitleScene') as TitleScene).launchGame();
      } else if (game.scene.isActive('GameOverScene')) {
        (game.scene.getScene('GameOverScene') as GameOverScene).restartGame();
      }
    },

    addParticle(type: ParticleType): void {
      if (game.scene.isActive('GameScene')) {
        (game.scene.getScene('GameScene') as GameScene).quickAddParticle(type);
      }
    },

    purgeAll(): void {
      if (game.scene.isActive('GameScene')) {
        (game.scene.getScene('GameScene') as GameScene).purgeAllParticles(false);
      }
    },
  };

  window.game = handle;
}

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(createGame).catch(createGame);
} else {
  createGame();
}
