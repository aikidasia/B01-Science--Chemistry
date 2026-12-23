import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { LabScene } from './scenes/LabScene';
import { sharedGameState } from './gameStateBridge';

let phaserGame: Phaser.Game | null = null;

function initGame(): void {
  const container = document.getElementById('game-container');
  const width = container?.clientWidth || window.innerWidth || 1280;
  const height = container?.clientHeight || window.innerHeight || 720;

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width,
    height,
    backgroundColor: '#e6eef5',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [BootScene, TitleScene, LabScene],
  };

  phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  phaserGame.events.once('ready', () => {
    const canvas = phaserGame?.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Register deterministic window.game handle for playtesting & inspection
  window.game = {
    state: sharedGameState,
    sim(seconds: number): void {
      if (!phaserGame) return;
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = 1000 / 60;
      for (let i = 0; i < steps; i++) {
        phaserGame.step(performance.now() + i * dt, dt);
      }
    },
    pause(): void {
      phaserGame?.scene.scenes.forEach((s) => {
        if (s.scene.isActive()) s.scene.pause();
      });
    },
    resume(): void {
      phaserGame?.scene.scenes.forEach((s) => {
        if (s.scene.isPaused()) s.scene.resume();
      });
    },
  };
}

// Wait for curated offline fonts to load before rendering canvas typography
const fontsReady = document.fonts?.ready ?? Promise.resolve();
fontsReady.finally(() => {
  initGame();
});
