import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { LabScene } from './scenes/LabScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#070d14',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: true,
  },
  scene: [BootScene, LabScene],
};

const game = new Phaser.Game(config);

// WebGL context loss recovery
window.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
});

window.addEventListener('webglcontextrestored', () => {
  if (game.isBooted) {
    game.scale.refresh();
  }
});
