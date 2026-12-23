import Phaser from 'phaser';
import { AudioManager } from './audio';
import { FactoryScene } from './scenes/FactoryScene';
import { GameHandle, ReactantId } from './types';
import { HudController } from './ui/HudController';

async function boot(): Promise<void> {
  // Wait briefly for offline @font-face fonts before creating canvas text
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  const audio = new AudioManager();
  const factoryScene = new FactoryScene();

  const hud = new HudController(audio, {
    onStartGame: () => factoryScene.startGame(),
    onSubmitPrediction: (limitingId, predictedYield) =>
      factoryScene.submitPrediction(limitingId, predictedYield),
    onDismissAlarm: () => factoryScene.dismissAlarm(),
    onRecyclePile: (id) => factoryScene.recyclePile(id),
    onNextShift: () => factoryScene.nextShift(),
    onRestartGame: () => factoryScene.restartGame(),
    onToggleTablet: (open) => factoryScene.setTabletDocked(open),
  });

  factoryScene.configure(audio, {
    onStateChange: (snapshot, shift, solution, lastOutcome) => {
      hud.renderState(snapshot, shift, solution, lastOutcome);
    },
    onShiftSummary: (summary) => {
      hud.showShiftSummary(summary);
    },
    onGameComplete: (report) => {
      hud.showFinalReport(report);
    },
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#134e4a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [factoryScene],
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.style.touchAction = 'none';
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Unlock audio on first pointer or keyboard gesture anywhere
  const unlockOnce = () => {
    audio.unlock();
  };
  window.addEventListener('pointerdown', unlockOnce, { once: true });
  window.addEventListener('keydown', unlockOnce, { once: true });

  // Expose deterministic window.game handle for playtesting and inspection
  const handle: GameHandle = {
    get state() {
      return factoryScene.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        factoryScene.stepSimulation(dt);
      }
    },
    pause() {
      factoryScene.pause();
    },
    resume() {
      factoryScene.resume();
    },
    startGame() {
      factoryScene.startGame();
    },
    submitPrediction(limitingId: ReactantId, predictedYield: number) {
      factoryScene.submitPrediction(limitingId, predictedYield);
    },
    dismissAlarm() {
      factoryScene.dismissAlarm();
    },
    recyclePile(id: ReactantId) {
      factoryScene.recyclePile(id);
    },
    nextShift() {
      factoryScene.nextShift();
    },
    restartGame() {
      factoryScene.restartGame();
    },
  };

  window.game = handle;
}

void boot();
