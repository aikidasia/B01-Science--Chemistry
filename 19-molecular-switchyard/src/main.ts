import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { SwitchyardScene } from './scenes/SwitchyardScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#141923',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
  },
  render: {
    antialias: true,
    pixelArt: false,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    powerPreference: 'high-performance',
  },
  audio: {
    disableWebAudio: false,
  },
  scene: [BootScene, SwitchyardScene],
};

const game = new Phaser.Game(config);

// Handle WebGL context loss cleanly
game.events.once('ready', () => {
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
      },
      false
    );
  }
});
