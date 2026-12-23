import Phaser from 'phaser';
import { ForgeScene } from './scenes/ForgeScene';
import { UIController } from './ui';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // Proceed with fallback font if font loading times out
    }
  }

  const forgeScene = new ForgeScene();

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#141214',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [forgeScene],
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

  new UIController(forgeScene);

  // Expose deterministic debug/playtest handle
  window.game = {
    get state() {
      return forgeScene.getRuntimeState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        forgeScene.simStep(dt);
      }
    },
    pause() {
      game.scene.pause('ForgeScene');
    },
    resume() {
      game.scene.resume('ForgeScene');
    },
    startOrders() {
      forgeScene.startOrders();
    },
    startSandbox() {
      forgeScene.startSandbox();
    },
    triggerStrike() {
      forgeScene.triggerStrike();
    },
    triggerClamp() {
      forgeScene.triggerClamp();
    },
  };
}

boot();
