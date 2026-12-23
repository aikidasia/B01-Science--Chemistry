import Phaser from 'phaser';
import { loadSaveData, registerAutoSave } from './platform';
import { LabScene } from './scenes/LabScene';
import { LabAudio } from './systems/audio';
import { LabHud } from './systems/hud';
import { LabSimulation } from './systems/simulation';
import type { GameHandle } from './types';

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts before first canvas text draw
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 400)),
    ]);
  }

  const audio = new LabAudio();
  const sim = new LabSimulation(audio);
  const hud = new LabHud(sim);

  // Hydrate persistent progress asynchronously without blocking title screen
  void loadSaveData().then((save) => {
    sim.hydrate(save);
  });

  const unsubscribeAutoSave = registerAutoSave(() => sim.getSaveData());

  const labScene = new LabScene();
  labScene.attachSimulation(sim);

  const container = document.getElementById('game-container')!;
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b1220',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [labScene],
  });

  // WebGL context lost safeguard
  game.events.once(Phaser.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        sim.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        sim.setPaused(false);
      });
    }
  });

  // Expose deterministic window.game debug & playtest handle
  const handle: GameHandle = {
    get state() {
      const snap = sim.getSnapshot();
      return {
        screen: snap.screen,
        score: snap.score,
        lives: snap.leakActive ? 0 : 1,
        player: {
          phase: snap.phase,
          activeOrderId: snap.activeOrderId,
          tempC: snap.currentTempC,
          pressurePsi: snap.pressurePsi,
          leakActive: snap.leakActive,
          completedCount: Object.keys(snap.completedOrders).length,
        },
      };
    },
    sim(seconds: number) {
      const stepSize = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(stepSize, remaining);
        sim.step(dt);
        remaining -= dt;
      }
      hud.render(sim.getSnapshot());
    },
    pause() {
      sim.setPaused(true);
    },
    resume() {
      sim.setPaused(false);
    },
    triggerLeakForTest() {
      sim.triggerLeak('Diagnostic test rupture triggered.');
    },
  };

  window.game = handle;

  window.addEventListener('beforeunload', () => {
    unsubscribeAutoSave();
    audio.destroy();
  });
}

void boot();
