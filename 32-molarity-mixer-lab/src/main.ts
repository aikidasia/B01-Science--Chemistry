import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { LabScene } from './scenes/LabScene';
import { ShiftSummaryScene } from './scenes/ShiftSummaryScene';

function createGame(): Phaser.Game {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#e6f4f5',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [BootScene, TitleScene, LabScene, ShiftSummaryScene],
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.events.once(Phaser.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Expose typed window.game handle for deterministic playtesting & inspection
  window.game = {
    state: {
      screen: 'title',
      mode: 'shift',
      score: 0,
      lives: 5,
      orderIndex: 1,
      ordersTotal: 6,
      efficiencyPct: 100,
      selectedReagent: 'cobalt',
      pipetteMl: 20,
      flaskStockMl: 0,
      flaskWaterMl: 0,
      flaskTotalMl: 0,
      targetVolumeMl: 100,
      targetMolarity: 0.5,
      requiredStockMl: 25,
      currentMolarity: 0,
      pressure: 0,
      fizzActive: false,
      powerOut: false,
      player: { x: 0, y: 0 },
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      const labScene = game.scene.getScene('LabScene') as LabScene | undefined;
      if (labScene && labScene.scene.isActive()) {
        for (let i = 0; i < steps; i++) {
          labScene.stepSimulation(dt);
        }
      }
    },
    pause() {
      game.scene.scenes.forEach((s) => {
        if (s.scene.isActive()) s.scene.pause();
      });
    },
    resume() {
      game.scene.scenes.forEach((s) => {
        if (s.scene.isPaused()) s.scene.resume();
      });
    },
  };

  return game;
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // Proceed even if font promise rejects
    }
  }
  createGame();
}

void boot();
