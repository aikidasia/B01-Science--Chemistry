import Phaser from 'phaser';
import { SoundManager } from './audio';
import { loadProgress } from './platform';
import { CampsiteScene } from './scenes/CampsiteScene';
import { LiveTelemetry, MaterialId } from './types';
import { HudOverlay } from './ui/HudOverlay';

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const progress = await loadProgress();
  const soundMgr = new SoundManager();
  const scene = new CampsiteScene();

  let latestTelemetry: LiveTelemetry | null = null;

  const hud = new HudOverlay({
    onStartGame: () => {
      hud.setTitleVisible(false);
      scene.startGame();
    },
    onSelectMetal: (metal: MaterialId) => {
      scene.submitIdentification(metal);
    },
    onResetWater: () => {
      scene.resetWaterAndSample();
    },
    onToggleMute: () => soundMgr.toggleMute(),
    onRetryLevel: () => {
      scene.loadChallenge(latestTelemetry?.challengeIndex ?? 0, true);
      scene.startGame();
    },
    onNextLevel: () => {
      const nextIdx = (latestTelemetry?.challengeIndex ?? 0) + 1;
      scene.loadChallenge(nextIdx, true);
      scene.startGame();
    },
  });

  scene.configure(
    soundMgr,
    {
      onTelemetry: (t: LiveTelemetry) => {
        latestTelemetry = t;
        hud.update(t);
        syncWindowGameState(t);
      },
      onChallengeFinished: (opts) => {
        hud.showResult(opts);
      },
    },
    progress
  );

  const gameConfig: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#1a1412',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [scene],
  };

  const phaserGame = new Phaser.Game(gameConfig);

  // WebGL context loss resilience
  phaserGame.events.once('ready', () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  const stateObj = {
    screen: 'title' as 'title' | 'playing' | 'result' | 'gameover',
    score: progress.bestScore || 0,
    lives: 3,
    challengeIndex: 0,
    starsTotal: 0,
    blockTempC: 20,
    waterTempC: 20,
    equilibrated: false,
    raccoonActive: false,
    scatteredCount: 0,
    player: { x: 420, y: 420 },
  };

  function syncWindowGameState(t: LiveTelemetry): void {
    stateObj.screen = t.screen;
    stateObj.score = t.score;
    stateObj.lives = Math.max(1, 3 - t.mistakes);
    stateObj.challengeIndex = t.challengeIndex;
    stateObj.starsTotal = t.starsEarnedTotal;
    stateObj.blockTempC = Number(t.blockTempC.toFixed(2));
    stateObj.waterTempC = Number(t.waterTempC.toFixed(2));
    stateObj.equilibrated = t.equilibrated;
    stateObj.raccoonActive = t.raccoonActive;
    stateObj.scatteredCount = t.scatteredCount;
  }

  window.game = {
    state: stateObj,
    sim(seconds: number): void {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause(): void {
      scene.pauseSim();
    },
    resume(): void {
      scene.resumeSim();
    },
    startGame(): void {
      hud.setTitleVisible(false);
      scene.startGame();
    },
    startChallenge(idx: number): void {
      hud.setTitleVisible(false);
      hud.hideResult();
      scene.loadChallenge(idx, false);
      scene.startGame();
    },
    pumpBellows(): void {
      scene.pumpBellows();
    },
    moveSampleToFire(): void {
      scene.moveSampleToFire();
    },
    dropSampleInCalorimeter(): void {
      scene.dropSampleInCalorimeter();
    },
    spawnRaccoon(): void {
      scene.spawnRaccoon();
    },
    spraySquirtBottle(): void {
      scene.spraySquirtBottle();
    },
    triggerPressurePop(): void {
      scene.triggerPressurePop();
    },
    recallSamples(): void {
      scene.recallSamples();
    },
    submitIdentification(m: MaterialId): void {
      scene.submitIdentification(m);
    },
  };
}

void boot();
