import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { ReactorScene } from './scenes/ReactorScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth || 1280,
  height: window.innerHeight || 720,
  backgroundColor: '#07111a',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: false,
  },
  scene: [BootScene, ReactorScene],
};

const game = new Phaser.Game(config);

// Graceful WebGL context loss handling
window.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
});

// Prevent unhandled touch bounce on mobile
document.addEventListener(
  'touchmove',
  (e) => {
    if (e.target instanceof HTMLCanvasElement) {
      e.preventDefault();
    }
  },
  { passive: false }
);

export default game;
