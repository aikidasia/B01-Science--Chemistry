import Phaser from 'phaser';
import { AudioManager } from './audio';
import { CHEMISTRY_SAMPLES } from './data/samples';
import { gameBus } from './events';
import { loadSaveData, persistSaveData, registerAutoSave } from './platform';
import { WorkbenchScene } from './scenes/WorkbenchScene';
import type { GameStateSnapshot, SaveData, StageId, VialBuffType } from './types';
import { ConsoleUI } from './ui/ConsoleUI';

const BOOST_MAX_SECONDS = 18;

class AstroChemGame {
  private phaserGame: Phaser.Game;
  private audio = new AudioManager();
  private ui: ConsoleUI;
  private saveData: SaveData = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    totalPodsCracked: 0,
  };

  private state: GameStateSnapshot = {
    screen: 'title',
    score: 0,
    credits: 0,
    highScore: 0,
    lives: 3,
    sampleIndex: 0,
    totalSamples: CHEMISTRY_SAMPLES.length,
    stage: 1,
    streak: 0,
    bestStreak: 0,
    boostMultiplier: 1.0,
    boostTimer: 0,
    boostMaxTimer: BOOST_MAX_SECONDS,
    podOpen: false,
    powerFluctuating: false,
    muted: false,
    buffs: {
      doubleCredits: false,
      stabilizeRemaining: 0,
    },
    player: { x: 250, y: 360 },
  };

  private selectedStage1: Array<number | null> = [];
  private selectedStage2: Array<number | null> = [];
  private selectedWholeMult = 1;
  private selectedMolFactor = 1;

  private powerCooldown = 19;
  private powerDuration = 0;
  private paused = false;
  private transitioningPod = false;
  private lastTickMs = performance.now();

  constructor() {
    this.ui = new ConsoleUI({
      onStart: () => this.startGame(),
      onRestart: () => this.startGame(),
      onSelectStage1Option: (elIdx, val) => this.selectStage1(elIdx, val),
      onSelectStage2Option: (elIdx, val) => this.selectStage2(elIdx, val),
      onSelectWholeMult: (mult) => this.selectWholeMult(mult),
      onSelectMolFactor: (factor) => this.selectMolFactor(factor),
      onLockStage: () => this.attemptLockStage(),
      onToggleMute: () => this.toggleMute(),
    });

    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#070b11',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [WorkbenchScene],
    });

    // Wire Phaser workbench interactions
    gameBus.on('vial:shattered', (buffType) => this.applyVialBuff(buffType));
    gameBus.on('wheel:clicked', () => {
      if (this.state.screen === 'playing') {
        this.attemptLockStage();
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'm' || ev.key === 'M') {
        this.toggleMute();
        return;
      }
      if (this.state.screen === 'playing' && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        this.attemptLockStage();
      }
    });

    // Hydrate saved high score asynchronously without blocking boot
    void loadSaveData().then((loaded) => {
      this.saveData = loaded;
      this.state.highScore = loaded.highScore;
      this.ui.syncScreen(this.state);
    });

    registerAutoSave(() => ({
      ...this.saveData,
      highScore: Math.max(this.saveData.highScore, this.state.credits),
      bestStreak: Math.max(this.saveData.bestStreak, this.state.bestStreak),
    }));

    this.ui.syncScreen(this.state);
    this.registerDebugHandle();
    this.startTicker();
  }

  private getScene(): WorkbenchScene | null {
    return (this.phaserGame.scene.getScene('WorkbenchScene') as WorkbenchScene) ?? null;
  }

  private currentSample() {
    return CHEMISTRY_SAMPLES[
      Math.min(this.state.sampleIndex, CHEMISTRY_SAMPLES.length - 1)
    ];
  }

  public startGame(): void {
    this.audio.unlock();
    this.audio.play('beep');

    this.state.screen = 'playing';
    this.state.credits = 0;
    this.state.score = 0;
    this.state.sampleIndex = 0;
    this.state.streak = 0;
    this.state.bestStreak = 0;
    this.state.boostMultiplier = 1.0;
    this.state.boostTimer = 0;
    this.state.podOpen = false;
    this.state.powerFluctuating = false;
    this.state.buffs = { doubleCredits: false, stabilizeRemaining: 0 };
    this.transitioningPod = false;
    this.powerCooldown = 18;
    this.powerDuration = 0;

    this.loadSample(0);
    gameBus.emit('vials:respawn');
    this.ui.syncScreen(this.state);
    this.ui.syncHud(this.state);
  }

  private loadSample(index: number): void {
    this.state.sampleIndex = index;
    this.state.stage = 1;
    this.state.podOpen = false;
    this.transitioningPod = false;

    const sample = this.currentSample();
    this.selectedStage1 = sample.elements.map(() => null);
    this.selectedStage2 = sample.elements.map(() => null);
    this.selectedWholeMult = 1;
    this.selectedMolFactor = 1;

    gameBus.emit('pod:reset', index, sample.coreTint);
    this.ui.setStatus('Dial in calibrated moles for each element, then lock Stage 1.');
    this.renderCurrentStage();
    this.ui.syncHud(this.state);
  }

  private renderCurrentStage(): void {
    this.ui.renderSampleStage(
      this.currentSample(),
      this.state.stage,
      this.selectedStage1,
      this.selectedStage2,
      this.selectedWholeMult,
      this.selectedMolFactor
    );
  }

  private selectStage1(elIdx: number, val: number): void {
    if (this.transitioningPod) return;
    this.audio.unlock();
    this.audio.play('beep');
    this.selectedStage1[elIdx] = val;
    gameBus.emit('wheel:nudge');
    this.renderCurrentStage();
  }

  private selectStage2(elIdx: number, val: number): void {
    if (this.transitioningPod) return;
    this.audio.unlock();
    this.audio.play('beep');
    this.selectedStage2[elIdx] = val;
    gameBus.emit('wheel:nudge');
    this.renderCurrentStage();
  }

  private selectWholeMult(mult: number): void {
    if (this.transitioningPod) return;
    this.audio.unlock();
    this.audio.play('beep');
    this.selectedWholeMult = mult;
    gameBus.emit('wheel:nudge');
    this.renderCurrentStage();
  }

  private selectMolFactor(factor: number): void {
    if (this.transitioningPod) return;
    this.audio.unlock();
    this.audio.play('beep');
    this.selectedMolFactor = factor;
    gameBus.emit('wheel:nudge');
    this.renderCurrentStage();
  }

  private attemptLockStage(): void {
    if (this.state.screen !== 'playing' || this.transitioningPod) return;
    this.audio.unlock();
    const sample = this.currentSample();

    if (this.state.stage === 1) {
      if (this.selectedStage1.some((v) => v === null)) {
        this.ui.setStatus('Select a mole readout for every element first!', 'err');
        this.audio.play('beep');
        return;
      }
      const allCorrect = sample.elements.every(
        (el, i) => Math.abs((this.selectedStage1[i] ?? -99) - el.moles) < 0.05
      );
      if (allCorrect) {
        this.onStageSuccess(1);
      } else {
        this.onStageError('Calibration mismatch! Harmless smoke vented — check mass ÷ atomic mass.');
      }
    } else if (this.state.stage === 2) {
      if (this.selectedStage2.some((v) => v === null)) {
        this.ui.setStatus('Select a divided ratio for every element first!', 'err');
        this.audio.play('beep');
        return;
      }
      const allCorrect = sample.elements.every(
        (el, i) => Math.abs((this.selectedStage2[i] ?? -99) - el.ratio) < 0.05
      );
      if (allCorrect) {
        this.onStageSuccess(2);
      } else {
        this.onStageError('Ratio mismatch! Smoke vented — divide each mole value by the smallest.');
      }
    } else {
      const wholeOk = this.selectedWholeMult === sample.wholeMultiplier;
      const molOk = this.selectedMolFactor === sample.molecularFactor;
      if (wholeOk && molOk) {
        this.onPodCracked();
      } else if (!wholeOk) {
        this.onStageError('Decimals remain! Multiply ratios to simplest whole numbers first.');
      } else {
        this.onStageError(
          `Molar mass peak mismatch! Scale molecular factor to match ${sample.targetMolarMass.toFixed(1)} g/mol.`
        );
      }
    }
  }

  private onStageSuccess(clearedStage: StageId): void {
    this.audio.play('wheel_lock');
    this.audio.play('stage_clear');
    gameBus.emit('stage:locked', clearedStage);

    // Advance analytical boost streak
    this.state.streak += 1;
    this.state.bestStreak = Math.max(this.state.bestStreak, this.state.streak);
    this.state.boostMultiplier = Math.min(3.0, 1.0 + Math.floor(this.state.streak / 2) * 0.5);
    this.state.boostTimer = BOOST_MAX_SECONDS;
    this.getScene()?.setBoostVisual(this.state.boostMultiplier > 1.0);

    const stageBonus = Math.round(50 * this.state.boostMultiplier);
    this.addCredits(stageBonus);

    this.state.stage = (clearedStage + 1) as StageId;
    this.ui.setStatus(
      `Stage ${clearedStage} locked! +${stageBonus} credits (${this.state.boostMultiplier.toFixed(1)}× boost).`,
      'ok'
    );
    this.renderCurrentStage();
    this.ui.syncHud(this.state);
  }

  private onStageError(msg: string): void {
    this.audio.play('smoke_vent');
    gameBus.emit('stage:mistake', this.state.stage);
    this.state.streak = 0;
    this.state.boostMultiplier = 1.0;
    this.state.boostTimer = 0;
    this.getScene()?.setBoostVisual(false);

    // Reset current stage selections cleanly
    if (this.state.stage === 1) {
      this.selectedStage1 = this.currentSample().elements.map(() => null);
    } else if (this.state.stage === 2) {
      this.selectedStage2 = this.currentSample().elements.map(() => null);
    } else {
      this.selectedWholeMult = 1;
      this.selectedMolFactor = 1;
    }

    this.ui.setStatus(msg, 'err');
    this.renderCurrentStage();
    this.ui.syncHud(this.state);
  }

  private onPodCracked(): void {
    this.transitioningPod = true;
    this.state.podOpen = true;
    this.audio.play('pod_open');
    gameBus.emit('pod:cracked', this.state.sampleIndex);

    this.state.streak += 1;
    this.state.bestStreak = Math.max(this.state.bestStreak, this.state.streak);
    this.state.boostMultiplier = Math.min(3.0, 1.0 + Math.floor(this.state.streak / 2) * 0.5);
    this.state.boostTimer = BOOST_MAX_SECONDS;
    this.getScene()?.setBoostVisual(this.state.boostMultiplier > 1.0);

    let reward = Math.round(250 * this.state.boostMultiplier);
    if (this.state.buffs.doubleCredits) {
      reward *= 2;
      this.state.buffs.doubleCredits = false;
    }
    this.addCredits(reward);

    const sample = this.currentSample();
    this.ui.setStatus(
      `POD OPEN: ${sample.compoundName} transmitted! +${reward} credits`,
      'ok'
    );
    this.ui.syncHud(this.state);

    this.saveData.totalPodsCracked += 1;
    this.saveData.highScore = Math.max(this.saveData.highScore, this.state.credits);
    this.saveData.bestStreak = Math.max(this.saveData.bestStreak, this.state.bestStreak);
    void persistSaveData(this.saveData);

    window.setTimeout(() => {
      if (this.state.screen !== 'playing') return;
      if (this.state.sampleIndex + 1 < CHEMISTRY_SAMPLES.length) {
        gameBus.emit('vials:respawn');
        this.loadSample(this.state.sampleIndex + 1);
      } else {
        this.state.screen = 'gameover';
        this.ui.syncScreen(this.state);
      }
    }, 1750);
  }

  private applyVialBuff(buffType: VialBuffType): void {
    if (this.state.screen !== 'playing') return;
    this.audio.unlock();
    this.audio.play('glass_shatter');

    if (buffType === 'credits') {
      this.state.buffs.doubleCredits = true;
      this.ui.setStatus('AMBER VIAL SHATTERED: Next pod transmission pays 2× Credits!', 'ok');
    } else if (buffType === 'stabilize') {
      this.state.buffs.stabilizeRemaining = 18;
      this.state.boostTimer = Math.max(this.state.boostTimer, BOOST_MAX_SECONDS);
      this.ui.setStatus('CYAN VIAL SHATTERED: Analytical Boost timer frozen for 18s!', 'ok');
    } else if (buffType === 'calibrate') {
      this.autoCalibrateCurrentStage();
      this.ui.setStatus('EMERALD VIAL SHATTERED: Stage dials auto-calibrated!', 'ok');
    }
    this.ui.syncHud(this.state);
  }

  private autoCalibrateCurrentStage(): void {
    const sample = this.currentSample();
    if (this.state.stage === 1) {
      this.selectedStage1 = sample.elements.map((e) => e.moles);
    } else if (this.state.stage === 2) {
      this.selectedStage2 = sample.elements.map((e) => e.ratio);
    } else {
      this.selectedWholeMult = sample.wholeMultiplier;
      this.selectedMolFactor = sample.molecularFactor;
    }
    this.renderCurrentStage();
  }

  private addCredits(amount: number): void {
    this.state.credits += amount;
    this.state.score = this.state.credits;
    this.state.highScore = Math.max(this.state.highScore, this.state.credits);
  }

  private toggleMute(): void {
    this.audio.unlock();
    this.state.muted = this.audio.toggleMute();
    this.ui.syncScreen(this.state);
  }

  public stepSimulation(dt: number): void {
    if (this.paused || this.state.screen !== 'playing') return;

    // Stabilize buff countdown
    if (this.state.buffs.stabilizeRemaining > 0) {
      this.state.buffs.stabilizeRemaining = Math.max(
        0,
        this.state.buffs.stabilizeRemaining - dt
      );
    } else if (this.state.boostTimer > 0) {
      this.state.boostTimer = Math.max(0, this.state.boostTimer - dt);
      if (this.state.boostTimer === 0 && this.state.boostMultiplier > 1.0) {
        this.state.boostMultiplier = 1.0;
        this.state.streak = 0;
        this.getScene()?.setBoostVisual(false);
      }
    }

    // Random power fluctuations
    if (this.state.powerFluctuating) {
      this.powerDuration -= dt;
      if (this.powerDuration <= 0) {
        this.state.powerFluctuating = false;
        gameBus.emit('power:fluctuate', false);
        this.powerCooldown = 20 + Math.random() * 10;
      }
    } else {
      this.powerCooldown -= dt;
      if (this.powerCooldown <= 0) {
        this.state.powerFluctuating = true;
        this.powerDuration = 2.4;
        this.audio.play('power_flicker');
        gameBus.emit('power:fluctuate', true);
      }
    }

    this.ui.syncHud(this.state);
  }

  private startTicker(): void {
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - this.lastTickMs) / 1000);
      this.lastTickMs = now;
      this.stepSimulation(dt);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  private registerDebugHandle(): void {
    window.game = {
      state: this.state,
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(stepDt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => this.startGame(),
      solveCurrentStage: () => {
        this.autoCalibrateCurrentStage();
        this.attemptLockStage();
      },
      triggerSmokeMistake: () => {
        this.onStageError('Test smoke vent triggered.');
      },
    };
  }
}

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  new AstroChemGame();
}

void boot();
