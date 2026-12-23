import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { GameScene } from './scenes/GameScene';
import { GameHandleState } from './types';

const sharedState: GameHandleState = {
  screen: 'title',
  score: 0,
  lives: 3,
  streak: 0,
  bestStreak: 0,
  reactionIndex: 0,
  reactionName: '',
  isBalanced: false,
  catalystActive: false,
  catalystRemaining: 0,
  unlockedPins: [],
  reactantCoeffs: [],
  productCoeffs: [],
  player: { x: 0, y: 0, pins: 0 },
};

let phaserGame: Phaser.Game | null = null;

export function updateWindowGameState(partial: Partial<GameHandleState>): void {
  Object.assign(sharedState, partial);
}

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#16120f',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: false,
  },
  scene: [BootScene, TitleScene, GameScene],
};

phaserGame = new Phaser.Game(config);

// Handle WebGL context loss gracefully
phaserGame.events.once('ready', () => {
  const canvas = phaserGame?.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});

// Register deterministic window.game handle for playtesting and inspection
window.game = {
  state: sharedState,
  sim(seconds: number): void {
    if (!phaserGame) return;
    const steps = Math.max(1, Math.round(seconds * 60));
    const dtMs = (seconds * 1000) / steps;
    const activeScenes = phaserGame.scene.getScenes(true);
    for (let i = 0; i < steps; i++) {
      for (const sc of activeScenes) {
        if (typeof sc.update === 'function') {
          sc.update(phaserGame.getTime() + i * dtMs, dtMs);
        }
      }
    }
  },
  pause(): void {
    if (!phaserGame) return;
    for (const sc of phaserGame.scene.getScenes(true)) {
      sc.scene.pause();
    }
  },
  resume(): void {
    if (!phaserGame) return;
    for (const sc of phaserGame.scene.getScenes(false)) {
      if (sc.scene.isPaused()) {
        sc.scene.resume();
      }
    }
  },
  setCoefficients(reactants: number[], products: number[]): void {
    const gs = phaserGame?.scene.getScene('GameScene') as GameScene | undefined;
    if (gs && gs.scene.isActive()) {
      gs.applyCoefficientsExternal(reactants, products);
    }
  },
};
