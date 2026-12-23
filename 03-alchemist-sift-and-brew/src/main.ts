import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { WorkshopScene } from './scenes/WorkshopScene';

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 800)),
      ]);
    } catch {
      // Proceed with fallback font if needed
    }
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#1b120c',
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    scene: [BootScene, WorkshopScene],
    callbacks: {
      postBoot: (game) => {
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (ev) => {
            ev.preventDefault();
          });
        }
      },
    },
  };

  new Phaser.Game(config);
}

bootstrap();
