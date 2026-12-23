import Phaser from 'phaser';
import { LabScene } from './scenes/LabScene';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
    } catch {
      // Proceed with fallback fonts if font loading fails
    }
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0b1622',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [LabScene],
  };

  const game = new Phaser.Game(config);

  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
    });
  }
}

boot();
