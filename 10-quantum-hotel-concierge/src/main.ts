import Phaser from 'phaser';
import { HotelScene } from './scenes/HotelScene';

async function boot(): Promise<void> {
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // Proceed with fallback fonts if FontFaceSet unavailable
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#0b2226',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [HotelScene],
  };

  const game = new Phaser.Game(config);

  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
    });
  }
}

void boot();
