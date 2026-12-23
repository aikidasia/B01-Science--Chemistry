import Phaser from 'phaser';
import { GasSimulation } from './simulation';
import { AudioManager } from './audio';
import { HabitatScene } from './scenes/HabitatScene';
import { UIController } from './ui';
import { loadHighScore, saveHighScore } from './platform';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const audio = new AudioManager();
  let sceneRef: HabitatScene | null = null;
  let uiRef: UIController | null = null;
  let paused = false;

  const sim = new GasSimulation({
    onCrackSpawned: () => {
      audio.playSfx('crack', 0.75);
    },
    onSolComplete: () => {
      audio.playSfx('sol_clear', 0.7);
    },
    onEnd: (victory, reason) => {
      void saveHighScore(sim.state.highScore);
      uiRef?.showEnd(victory, reason);
    },
  });

  // Hydrate high score asynchronously without blocking boot
  void loadHighScore().then((hs) => sim.setHighScore(hs));

  const startShift = () => {
    sim.startNewShift();
    paused = false;
    uiRef?.showPlaying();
    uiRef?.sync();
  };

  uiRef = new UIController(
    sim,
    audio,
    () => sceneRef,
    startShift,
    startShift,
  );
  uiRef.showTitle();

  const habitatScene = new HabitatScene();
  habitatScene.bindSystems(sim, audio, () => {
    sceneRef = habitatScene;
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'phaser-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2b1812',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [habitatScene],
  };

  const phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Main simulation + HUD + alarm loop synced with rAF
  let lastTime = performance.now();
  const tick = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;

    if (!paused) {
      uiRef?.pollGamepad();
      sim.step(dt);
      uiRef?.sync();
      audio.updatePressureAlarm(dt, sim.state.pressureKpa, sim.state.screen === 'playing');
    }

    syncWindowHandle();
    requestAnimationFrame(tick);
  };

  const syncWindowHandle = () => {
    if (!window.game) return;
    const st = sim.state;
    window.game.state = {
      screen: st.screen,
      score: Math.floor(st.score),
      lives: Math.ceil(st.hullIntegrity),
      pressureKpa: Number(st.pressureKpa.toFixed(2)),
      volumeM3: st.volumeM3,
      moles: Math.round(st.moles),
      tempK: Number(st.tempK.toFixed(1)),
      sol: st.sol,
      cracks: st.cracks.length,
      player: {
        heaterOn: st.heaterOn,
        volumeIndex: st.volumeIndex,
      },
    };
  };

  window.game = {
    state: {
      screen: 'title',
      score: 0,
      lives: 100,
      pressureKpa: 101.4,
      volumeM3: 100,
      moles: 4150,
      tempK: 294,
      sol: 1,
      cracks: 0,
      player: { heaterOn: false, volumeIndex: 1 },
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const stepDt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(stepDt);
      }
      uiRef?.sync();
      syncWindowHandle();
    },
    pause() {
      paused = true;
    },
    resume() {
      paused = false;
      lastTime = performance.now();
    },
    start() {
      startShift();
      syncWindowHandle();
    },
    restart() {
      startShift();
      syncWindowHandle();
    },
  };

  requestAnimationFrame(tick);
}

void boot();
