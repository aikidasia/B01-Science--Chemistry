import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { DuelScene } from './scenes/DuelScene';
import { GameHandle } from './types';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-root',
  width: window.innerWidth || 1280,
  height: window.innerHeight || 720,
  backgroundColor: '#140c07',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: false,
  },
  scene: [BootScene, DuelScene],
};

const game = new Phaser.Game(config);

// Handle WebGL context loss gracefully
game.events.once('ready', () => {
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
    });
  }
});

function getDuelScene(): DuelScene | null {
  try {
    const s = game.scene.getScene('DuelScene');
    return s && s.scene.isActive() ? (s as DuelScene) : null;
  } catch {
    return null;
  }
}

const handle: GameHandle = {
  get state() {
    const duel = getDuelScene();
    if (duel) {
      return duel.getStateSnapshot();
    }
    return {
      screen: 'title' as const,
      score: 0,
      bestScore: 0,
      lives: 16,
      maxTurns: 16,
      turnNumber: 1,
      solutionsRemaining: 10,
      totalSolutions: 10,
      ingotsClaimed: 0,
      streak: 0,
      validPlays: 0,
      invalidPlays: 0,
      acidGuardActive: false,
      guardCharges: 3,
      burnerCharges: 3,
      victory: false,
      player: {
        handSize: 0,
        deckRemaining: 0,
        selectedHandIndex: -1,
      },
    };
  },
  sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = (seconds * 1000) / steps;
    for (let i = 0; i < steps; i++) {
      game.step(performance.now() + i * dt, dt);
    }
  },
  pause(): void {
    const duel = getDuelScene();
    duel?.scene.pause();
  },
  resume(): void {
    const duel = getDuelScene();
    duel?.scene.resume();
  },
  startDuel(): void {
    getDuelScene()?.startDuel();
  },
  playMetalOnSlot(handIndex: number, slotIndex: number): boolean {
    return getDuelScene()?.playMetalOnSlot(handIndex, slotIndex) ?? false;
  },
  toggleScroll(): void {
    getDuelScene()?.toggleScroll();
  },
  activateGuard(): boolean {
    return getDuelScene()?.activateCorrosionGuard() ?? false;
  },
  placeBurner(slotIndex: number): boolean {
    return getDuelScene()?.placeBurnerOnSlot(slotIndex) ?? false;
  },
};

window.game = handle;
