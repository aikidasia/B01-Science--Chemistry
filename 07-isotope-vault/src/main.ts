import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { VaultScene } from './scenes/VaultScene';
import { GameHandle } from './types';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#07191f',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
  },
  scene: [BootScene, VaultScene],
};

const phaserGame = new Phaser.Game(config);

function getVaultScene(): VaultScene | null {
  const sc = phaserGame.scene.getScene('VaultScene');
  if (sc && phaserGame.scene.isActive('VaultScene')) {
    return sc as VaultScene;
  }
  return null;
}

const handle: GameHandle = {
  get state() {
    const sc = getVaultScene();
    if (sc) return sc.getStateSnapshot();
    return {
      screen: 'title' as const,
      score: 0,
      bestScore: 0,
      lives: 3,
      levelIndex: 0,
      totalLevels: 6,
      elementName: 'Carbon',
      elementSymbol: 'C',
      targetMass: 12.011,
      currentMass: 12.502,
      tolerance: 0.03,
      withinTolerance: false,
      abundances: [50, 50],
      locked: false,
      lockRemaining: 0,
      mistakes: 0,
      victory: false,
      player: { x: 0, y: 0 },
    };
  },
  set state(_v) {
    // Live getter reads from VaultScene directly
  },
  sim(seconds: number) {
    const sc = getVaultScene();
    if (!sc) return;
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      sc.stepSimulation(dt);
      remaining -= dt;
    }
  },
  pause() {
    const sc = getVaultScene();
    sc?.scene.pause();
  },
  resume() {
    const sc = getVaultScene();
    sc?.scene.resume();
  },
  startGame() {
    getVaultScene()?.startGame();
  },
  setAbundances(values: number[]) {
    getVaultScene()?.setAbundancesDirect(values);
  },
  calibrate() {
    getVaultScene()?.attemptCalibrate();
  },
};

window.game = handle;

// Handle WebGL context loss gracefully
phaserGame.events.once('ready', () => {
  const canvas = phaserGame.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});
