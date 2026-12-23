import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';
import { TitleScene } from './scenes/TitleScene';
import { appState } from './state';
import { GameHandle } from './types';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#0b1320',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
  },
  scene: [BootScene, TitleScene, GameScene],
};

const game = new Phaser.Game(config);

// Handle WebGL context loss gracefully
game.events.once('ready', () => {
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});

// Expose deterministic debug/state handle for automated playtesting
const handle: GameHandle = {
  state: appState.runtime,
  sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = (seconds * 1000) / steps;
    for (let i = 0; i < steps; i++) {
      game.step(performance.now() + i * dt, dt);
    }
  },
  pause(): void {
    game.loop.sleep();
  },
  resume(): void {
    game.loop.wake();
  },
  startGame(levelId?: number): void {
    const title = game.scene.getScene('TitleScene') as TitleScene | undefined;
    if (title && title.scene.isActive()) {
      title.startGame(levelId);
      return;
    }
    const gs = game.scene.getScene('GameScene') as GameScene | undefined;
    if (gs && gs.scene.isActive()) {
      gs.loadLevel(levelId ?? appState.runtime.levelId);
    }
  },
  loadLevel(levelId: number): void {
    const gs = game.scene.getScene('GameScene') as GameScene | undefined;
    if (gs && gs.scene.isActive()) {
      gs.loadLevel(levelId);
    }
  },
  placeTile(tileIndex: number, slotIndex?: number): boolean {
    const gs = game.scene.getScene('GameScene') as GameScene | undefined;
    if (gs && gs.scene.isActive()) {
      return gs.placeTrayTileByIndex(tileIndex, slotIndex);
    }
    return false;
  },
  flipSlot(slotIndex: number): boolean {
    const gs = game.scene.getScene('GameScene') as GameScene | undefined;
    if (gs && gs.scene.isActive()) {
      return gs.flipSlotTile(slotIndex);
    }
    return false;
  },
  launch(): boolean {
    const gs = game.scene.getScene('GameScene') as GameScene | undefined;
    if (gs && gs.scene.isActive()) {
      return gs.launchRailcar();
    }
    return false;
  },
};

window.game = handle;
