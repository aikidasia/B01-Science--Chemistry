import Phaser from 'phaser';
import { AudioManager } from './audio';
import { loadSaveData } from './platform';
import { LabScene } from './scenes/LabScene';
import { HudController } from './ui/HudController';

async function boot(): Promise<void> {
  // Ensure offline bundled fonts finish loading before Phaser canvas text renders
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // Proceed gracefully
    }
  }

  const audio = new AudioManager(false);
  const labScene = new LabScene();
  const hud = new HudController(labScene, audio);

  labScene.bindExternal(audio, {
    onStateChanged: () => hud.render(),
    onToast: (msg: string) => hud.showToast(msg),
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#5c3f24',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [labScene],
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

  // Expose deterministic window.game handle for playtesting & debugging
  window.game = {
    get state() {
      return labScene.getPublicState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        labScene.stepSimulation(dt);
      }
      hud.render();
    },
    pause() {
      labScene.setPaused(true);
    },
    resume() {
      labScene.setPaused(false);
    },
    startGame() {
      labScene.startGame();
      hud.render();
    },
    attachGroup(beakerId, siteIndex, groupId) {
      labScene.attachGroup(beakerId, siteIndex, groupId);
    },
    catalyzeEster(beakerId) {
      return labScene.catalyzeEster(beakerId);
    },
    stirActiveBeaker() {
      labScene.stirActiveBeaker();
    },
    serveOrder(orderUid) {
      return labScene.serveOrder(orderUid);
    },
    triggerAutumnFair() {
      labScene.triggerAutumnFair();
    },
  };

  // Hydrate saved state asynchronously without blocking initial boot
  void loadSaveData().then((save) => {
    audio.setMuted(save.muted);
    labScene.applySaveData(save);
    hud.render();
  });
}

void boot();
