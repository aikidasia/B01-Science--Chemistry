import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { PlayScene } from './scenes/PlayScene';
import { TitleScene } from './scenes/TitleScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#0c091c',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: false,
  },
  scene: [BootScene, TitleScene, PlayScene],
};

const phaserGame = new Phaser.Game(config);

// Handle WebGL context loss gracefully
phaserGame.events.once(Phaser.Core.Events.READY, () => {
  const canvas = phaserGame.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});

// Deterministic debug/playtest handle
window.game = {
  state: {
    screen: 'title',
    score: 0,
    gems: 0,
    streak: 0,
    netCharge: 0,
    padCount: 0,
    unlockedCount: 0,
    galleryOpen: false,
    targetFormula: '',
    lives: 3,
    player: { x: 0, y: 0 },
  },
  sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = (seconds * 1000) / steps;
    for (let i = 0; i < steps; i++) {
      phaserGame.step(performance.now() + i * dt, dt);
    }
  },
  pause(): void {
    phaserGame.loop.sleep();
  },
  resume(): void {
    phaserGame.loop.wake();
  },
};
