import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { CafeScene } from './scenes/CafeScene';
import { ShopScene } from './scenes/ShopScene';
import { TitleScene } from './scenes/TitleScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: '#1c120c',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    pixelArt: false,
    roundPixels: false,
  },
  scene: [BootScene, TitleScene, CafeScene, ShopScene],
};

const phaserGame = new Phaser.Game(config);

// Handle WebGL context loss gracefully
phaserGame.events.once('ready', () => {
  const canvas = phaserGame.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});

// Deterministic debug & playtest handle
window.game = {
  state: {
    screen: 'title',
    score: 0,
    coins: 0,
    shift: 1,
    timeLeft: 90,
    served: 0,
    activeBeaker: null,
    customersWaiting: 0,
    spillsActive: 0,
    lives: 3,
    player: { x: 0, y: 0 },
  },
  sim(seconds: number): void {
    const cafe = phaserGame.scene.getScene('CafeScene') as CafeScene | null;
    if (cafe && cafe.scene.isActive()) {
      cafe.simStep(seconds);
    }
  },
  pause(): void {
    const active = phaserGame.scene.getScenes(true);
    for (const s of active) {
      s.scene.pause();
    }
  },
  resume(): void {
    const paused = phaserGame.scene.getScenes(false).filter((s) => s.scene.isPaused());
    for (const s of paused) {
      s.scene.resume();
    }
  },
  setShiftTime(seconds: number): void {
    const cafe = phaserGame.scene.getScene('CafeScene') as CafeScene | null;
    if (cafe && cafe.scene.isActive()) {
      cafe.setShiftTimeLeft(seconds);
    }
  },
};
