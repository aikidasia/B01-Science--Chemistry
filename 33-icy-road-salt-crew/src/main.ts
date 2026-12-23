import Phaser from 'phaser';
import { DispatchScene } from './scenes/DispatchScene';
import { DispatchUI } from './ui';
import { loadProgress } from './platform';

async function boot(): Promise<void> {
  // Wait briefly for offline @font-face fonts so Phaser canvas text renders crisply
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // Proceed with fallback
  }

  void loadProgress();

  let sceneRef: DispatchScene | null = null;

  const ui = new DispatchUI({
    onStartGame: () => {
      sceneRef?.startNewGame();
    },
    onSelectSolute: (id) => {
      sceneRef?.selectSolute(id);
    },
    onSummaryPrimary: () => {
      sceneRef?.handleSummaryAction();
    },
  });

  const dispatchScene = new DispatchScene(ui);
  sceneRef = dispatchScene;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1a2d40',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [dispatchScene],
  });

  // Guard WebGL context loss cleanly
  const attachContextGuard = () => {
    const canvas = game.canvas;
    if (!canvas) return;
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  };
  game.events.once(Phaser.Core.Events.READY, attachContextGuard);

  // Expose deterministic handle for automated verification and debugging
  window.game = {
    get state() {
      return dispatchScene.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        dispatchScene.stepSimulation(dt);
      }
    },
    pause() {
      dispatchScene.setPaused(true);
    },
    resume() {
      dispatchScene.setPaused(false);
    },
    selectSolute(id) {
      dispatchScene.selectSolute(id);
    },
    dispatchToZone(zoneId) {
      return dispatchScene.dispatchToZone(zoneId);
    },
    startShift(shiftIndex?: number) {
      dispatchScene.startShift(shiftIndex ?? 1);
    },
  };
}

void boot();
