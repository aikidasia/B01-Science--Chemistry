import Phaser from 'phaser';
import { AudioManager } from './audio';
import {
  computeAbortDepth,
  evaluateSafety,
  GAS_PRESETS,
  getMission,
  MISSIONS,
  normalizeMix,
  PURGE_PENALTY,
  rebalanceMix,
} from './chemistry';
import { loadSaveData, persistSaveData, registerAutoSave } from './platform';
import { DiveScene } from './scenes/DiveScene';
import {
  DiveOutcome,
  DivePhase,
  GameScreen,
  GameStateSnapshot,
  GasKey,
  GasMix,
  SaveData,
} from './types';
import { UIController } from './ui';

class DepthGasBlenderApp {
  private game!: Phaser.Game;
  private scene!: DiveScene;
  private ui!: UIController;
  private audio = new AudioManager(false);

  private screen: GameScreen = 'title';
  private phase: DivePhase = 'blending';
  private missionIndex = 0;
  private score = 0;
  private highScore = 0;
  private bestMission = 0;
  private lives = 3;
  private mix: GasMix = { o2: 21, n2: 79, he: 0 };
  private hybridBoost = false;

  private diverDepthM = 0;
  private phaseTimer = 0;
  private abortTargetDepthM: number | null = null;
  private pendingOutcome: DiveOutcome | null = null;
  private lastOutcome: DiveOutcome | null = null;
  private paused = false;
  private wasSafe = true;
  private gamepadCooldown = 0;

  public async boot(): Promise<void> {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    const save = await loadSaveData();
    this.highScore = save.highScore;
    this.bestMission = save.bestMission;
    this.audio.setMuted(save.muted);

    this.ui = new UIController({
      onStartGame: () => this.startNewRun(),
      onGasChange: (gas, val) => this.adjustGas(gas, val),
      onGasStep: (gas, delta) => this.adjustGas(gas, this.mix[gas] + delta),
      onPresetSelect: (mix) => this.applyPreset(mix),
      onToggleBoost: () => this.toggleBoost(),
      onPurge: () => this.triggerPurge(),
      onSendDiver: () => this.sendDiver(),
      onNextOrRetry: () => this.handleModalPrimary(),
      onRestartRun: () => this.startNewRun(),
      onContinueEndless: () => this.continueEndless(),
      onToggleMute: () => this.toggleMute(),
    });
    this.ui.setStartReady(false);

    this.scene = new DiveScene();
    this.scene.bindCallbacks(
      () => {
        this.ui.setStartReady(true);
        this.syncAll();
      },
      (dtSec) => this.step(dtSec)
    );

    const container = document.getElementById('game-container') ?? document.body;
    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#031526',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
        antialias: true,
      },
      scene: [this.scene],
    });

    const canvas = this.game.canvas;
    if (canvas) {
      canvas.style.touchAction = 'none';
      canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    }

    this.bindInputs();
    this.registerWindowHandle();
    registerAutoSave(() => this.getSaveSnapshot());
    this.syncAll();
  }

  private getSaveSnapshot(): SaveData {
    return {
      highScore: Math.max(this.highScore, this.score),
      bestMission: Math.max(this.bestMission, this.missionIndex),
      muted: this.audio.isMuted(),
    };
  }

  private saveProgress(): void {
    const snap = this.getSaveSnapshot();
    this.highScore = snap.highScore;
    this.bestMission = snap.bestMission;
    persistSaveData(snap);
  }

  private bindInputs(): void {
    const unlockOnce = () => this.audio.unlock();
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', (e) => {
      this.audio.unlock();
      if (e.repeat) return;
      const key = e.key.toLowerCase();
      if (key === 'm') {
        this.toggleMute();
        return;
      }
      if (this.screen === 'title' && (key === 'enter' || key === ' ')) {
        e.preventDefault();
        this.startNewRun();
        return;
      }
      if (this.screen === 'playing') {
        if (this.phase === 'result' && (key === 'enter' || key === ' ')) {
          e.preventDefault();
          this.handleModalPrimary();
          return;
        }
        if (this.phase === 'blending') {
          if (key === 'enter' || key === ' ') {
            e.preventDefault();
            this.sendDiver();
          } else if (key === 'p') {
            this.triggerPurge();
          } else if (key === 'b') {
            this.toggleBoost();
          } else if (key === '1') {
            this.applyPreset(GAS_PRESETS[0].mix);
          } else if (key === '2') {
            this.applyPreset(GAS_PRESETS[1].mix);
          } else if (key === '3') {
            this.applyPreset(GAS_PRESETS[2].mix);
          } else if (key === '4') {
            this.applyPreset(GAS_PRESETS[3].mix);
          }
        }
      } else if ((this.screen === 'gameover' || this.screen === 'victory') && (key === 'enter' || key === ' ')) {
        e.preventDefault();
        this.startNewRun();
      }
    });
  }

  private pollGamepad(dtSec: number): void {
    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dtSec);
    if (this.gamepadCooldown > 0 || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    if (pad.buttons[0]?.pressed) {
      this.gamepadCooldown = 0.35;
      this.audio.unlock();
      if (this.screen === 'title' || this.screen === 'gameover') {
        this.startNewRun();
      } else if (this.screen === 'playing' && this.phase === 'result') {
        this.handleModalPrimary();
      } else if (this.screen === 'playing' && this.phase === 'blending') {
        this.sendDiver();
      }
    } else if (this.screen === 'playing' && this.phase === 'blending') {
      if (pad.buttons[2]?.pressed) {
        this.gamepadCooldown = 0.35;
        this.toggleBoost();
      } else if (pad.buttons[1]?.pressed) {
        this.gamepadCooldown = 0.35;
        this.triggerPurge();
      }
    }
  }

  private startNewRun(): void {
    this.audio.unlock();
    this.audio.play('valve_click', 0.7);
    this.screen = 'playing';
    this.phase = 'blending';
    this.missionIndex = 0;
    this.score = 0;
    this.lives = 3;
    this.mix = { o2: 21, n2: 79, he: 0 };
    this.hybridBoost = false;
    this.diverDepthM = 0;
    this.lastOutcome = null;
    this.pendingOutcome = null;
    this.abortTargetDepthM = null;
    this.wasSafe = true;
    this.syncAll();
  }

  private continueEndless(): void {
    this.audio.unlock();
    this.audio.play('valve_click', 0.7);
    this.screen = 'playing';
    this.phase = 'blending';
    this.missionIndex = MISSIONS.length;
    this.diverDepthM = 0;
    this.lastOutcome = null;
    this.hybridBoost = false;
    this.syncAll();
  }

  private adjustGas(gas: GasKey, targetPct: number): void {
    if (this.screen !== 'playing' || this.phase !== 'blending') return;
    this.audio.unlock();
    const next = rebalanceMix(this.mix, gas, targetPct);
    if (next.o2 === this.mix.o2 && next.n2 === this.mix.n2 && next.he === this.mix.he) return;
    this.mix = next;
    this.scene.pulseTank(gas);
    this.audio.play('gas_hiss', 0.45, 75);
    this.checkSafetyTransitionAudio();
    this.syncAll();
  }

  private applyPreset(preset: GasMix): void {
    if (this.screen !== 'playing' || this.phase !== 'blending') return;
    this.audio.unlock();
    this.mix = normalizeMix(preset.o2, preset.n2, preset.he);
    this.scene.pulseTank('o2');
    this.scene.pulseTank('n2');
    this.scene.pulseTank('he');
    this.audio.play('valve_click', 0.7);
    this.checkSafetyTransitionAudio();
    this.syncAll();
  }

  private toggleBoost(): void {
    if (this.screen !== 'playing' || this.phase !== 'blending') return;
    this.audio.unlock();
    this.hybridBoost = !this.hybridBoost;
    this.audio.play(this.hybridBoost ? 'boost_engage' : 'valve_click', 0.65);
    this.checkSafetyTransitionAudio();
    this.syncAll();
  }

  private triggerPurge(): void {
    if (this.screen !== 'playing' || this.phase !== 'blending') return;
    this.audio.unlock();
    this.phase = 'purging';
    this.phaseTimer = 0.72;
    this.score = Math.max(0, this.score - PURGE_PENALTY);
    this.hybridBoost = false;
    this.mix = { o2: 21, n2: 79, he: 0 };
    this.audio.play('purge_whoosh', 0.8);
    this.scene.triggerPurgeVfx();
    this.syncAll();
  }

  private checkSafetyTransitionAudio(): void {
    const mission = getMission(this.missionIndex);
    const evalNow = evaluateSafety(this.mix, mission.depthM, this.hybridBoost, mission.recommendedHeMax);
    if (this.wasSafe && !evalNow.isSafe) {
      this.audio.play('alarm_beep', 0.5, 450);
    }
    this.wasSafe = evalNow.isSafe;
  }

  private sendDiver(): void {
    if (this.screen !== 'playing' || this.phase !== 'blending') return;
    this.audio.unlock();

    const mission = getMission(this.missionIndex);
    // When hybrid boost is armed, transient +0.06 atm spike tests safety margin
    const transientSpike = this.hybridBoost ? 0.05 : 0;
    const assessment = evaluateSafety(
      this.mix,
      mission.depthM,
      this.hybridBoost,
      mission.recommendedHeMax,
      transientSpike
    );

    const success = assessment.isSafe;
    const abortDepth = success ? null : computeAbortDepth(this.mix, mission.depthM, this.hybridBoost);

    const basePts = mission.baseReward + assessment.efficiencyStars * 50;
    const pointsEarned = success
      ? Math.round(basePts * (this.hybridBoost ? 1.5 : 1.0))
      : 0;

    const diagnosis = success
      ? `Safe partial pressures maintained at ${mission.depthM}m.`
      : assessment.primaryFailure ?? 'Unsafe breathing gas mixture detected.';

    this.pendingOutcome = {
      success,
      mission,
      mix: { ...this.mix },
      assessment,
      hybridBoost: this.hybridBoost,
      pointsEarned,
      stars: assessment.efficiencyStars,
      abortDepthM: abortDepth,
      diagnosis,
    };

    this.abortTargetDepthM = abortDepth;
    this.diverDepthM = 0;
    this.phase = 'descending';
    this.phaseTimer = 0;
    this.audio.play('dive_splash', 0.75);
    this.syncAll();
  }

  private handleModalPrimary(): void {
    if (this.screen !== 'playing' || this.phase !== 'result' || !this.lastOutcome) return;
    this.audio.unlock();
    this.audio.play('valve_click', 0.65);

    if (this.lastOutcome.success) {
      this.missionIndex += 1;
      if (this.missionIndex === MISSIONS.length) {
        this.screen = 'victory';
        this.phase = 'blending';
        this.saveProgress();
        this.syncAll();
        return;
      }
      this.hybridBoost = false;
    }

    this.phase = 'blending';
    this.diverDepthM = 0;
    this.lastOutcome = null;
    this.wasSafe = evaluateSafety(
      this.mix,
      getMission(this.missionIndex).depthM,
      this.hybridBoost
    ).isSafe;
    this.syncAll();
  }

  private toggleMute(): void {
    this.audio.toggleMute();
    this.saveProgress();
    this.syncAll();
  }

  private step(dtSec: number): void {
    if (this.paused) return;
    this.pollGamepad(dtSec);

    if (this.screen !== 'playing') return;

    const mission = getMission(this.missionIndex);
    const speedMult = this.hybridBoost ? 1.8 : 1.0;

    if (this.phase === 'purging') {
      this.phaseTimer -= dtSec;
      if (this.phaseTimer <= 0) {
        this.phase = 'blending';
        this.wasSafe = evaluateSafety(this.mix, mission.depthM, this.hybridBoost).isSafe;
        this.syncAll();
      }
      return;
    }

    if (this.phase === 'descending') {
      const target = this.abortTargetDepthM ?? mission.depthM;
      const descentRate = Math.max(22, mission.depthM * 0.62) * speedMult;
      this.diverDepthM = Math.min(target, this.diverDepthM + descentRate * dtSec);

      if (this.diverDepthM >= target) {
        if (this.pendingOutcome && !this.pendingOutcome.success) {
          this.phase = 'aborting';
          this.phaseTimer = 0.45;
          this.audio.play('fail_buzz', 0.72);
          this.scene.triggerAbortVfx();
        } else {
          this.phase = 'rescuing';
          this.phaseTimer = 0.65;
          this.audio.play('rescue_chime', 0.78);
          this.scene.triggerRescueVfx();
        }
        this.syncAll();
      } else {
        this.syncSceneOnly();
      }
      return;
    }

    if (this.phase === 'rescuing') {
      this.phaseTimer -= dtSec;
      if (this.phaseTimer <= 0) {
        this.phase = 'ascending';
        this.syncAll();
      }
      return;
    }

    if (this.phase === 'aborting') {
      this.phaseTimer -= dtSec;
      if (this.phaseTimer <= 0) {
        const ascentRate = Math.max(38, mission.depthM * 0.95);
        this.diverDepthM = Math.max(0, this.diverDepthM - ascentRate * dtSec);
        if (this.diverDepthM <= 0) {
          this.completeDiveOutcome();
        } else {
          this.syncSceneOnly();
        }
      }
      return;
    }

    if (this.phase === 'ascending') {
      const ascentRate = Math.max(32, mission.depthM * 0.9) * speedMult;
      this.diverDepthM = Math.max(0, this.diverDepthM - ascentRate * dtSec);
      if (this.diverDepthM <= 0) {
        this.completeDiveOutcome();
      } else {
        this.syncSceneOnly();
      }
    }
  }

  private completeDiveOutcome(): void {
    const outcome = this.pendingOutcome;
    this.pendingOutcome = null;
    this.abortTargetDepthM = null;
    if (!outcome) {
      this.phase = 'blending';
      this.syncAll();
      return;
    }

    this.lastOutcome = outcome;
    if (outcome.success) {
      this.score += outcome.pointsEarned;
      this.highScore = Math.max(this.highScore, this.score);
      this.saveProgress();
      this.phase = 'result';
    } else {
      this.lives = Math.max(0, this.lives - 1);
      if (this.lives <= 0) {
        this.screen = 'gameover';
        this.phase = 'blending';
        this.saveProgress();
      } else {
        this.phase = 'result';
      }
    }
    this.syncAll();
  }

  private syncSceneOnly(): void {
    const mission = getMission(this.missionIndex);
    const assessment = evaluateSafety(this.mix, mission.depthM, this.hybridBoost, mission.recommendedHeMax);
    this.scene.syncVisualState({
      screen: this.screen,
      phase: this.phase,
      targetDepthM: mission.depthM,
      diverDepthM: this.diverDepthM,
      maxScaleDepthM: Math.max(100, mission.depthM + 15),
      mix: this.mix,
      hybridBoost: this.hybridBoost,
      isSafe: assessment.isSafe,
      aborting: this.phase === 'aborting',
    });
  }

  private syncAll(): void {
    const mission = getMission(this.missionIndex);
    const assessment = evaluateSafety(this.mix, mission.depthM, this.hybridBoost, mission.recommendedHeMax);

    this.scene.syncVisualState({
      screen: this.screen,
      phase: this.phase,
      targetDepthM: mission.depthM,
      diverDepthM: this.diverDepthM,
      maxScaleDepthM: Math.max(100, mission.depthM + 15),
      mix: this.mix,
      hybridBoost: this.hybridBoost,
      isSafe: assessment.isSafe,
      aborting: this.phase === 'aborting',
    });

    this.ui.render({
      screen: this.screen,
      phase: this.phase,
      mission,
      missionIndex: this.missionIndex,
      score: this.score,
      highScore: Math.max(this.highScore, this.score),
      lives: this.lives,
      mix: this.mix,
      hybridBoost: this.hybridBoost,
      assessment,
      muted: this.audio.isMuted(),
      lastOutcome: this.lastOutcome,
    });
  }

  private buildStateSnapshot(): GameStateSnapshot {
    const mission = getMission(this.missionIndex);
    const assessment = evaluateSafety(this.mix, mission.depthM, this.hybridBoost, mission.recommendedHeMax);
    const pos = this.scene?.getDiverWorldPosition?.() ?? { x: 0, y: 0 };
    return {
      screen: this.screen,
      phase: this.phase,
      score: this.score,
      highScore: Math.max(this.highScore, this.score),
      lives: this.lives,
      missionIndex: this.missionIndex,
      missionDepthM: mission.depthM,
      diverDepthM: Number(this.diverDepthM.toFixed(2)),
      mix: { ...this.mix },
      hybridBoost: this.hybridBoost,
      isSafe: assessment.isSafe,
      pTotal: Number(assessment.pressures.pTotal.toFixed(2)),
      pO2: Number(assessment.pressures.pO2.toFixed(2)),
      pN2: Number(assessment.pressures.pN2.toFixed(2)),
      pHe: Number(assessment.pressures.pHe.toFixed(2)),
      player: { x: pos.x, y: pos.y, depthM: Number(this.diverDepthM.toFixed(2)) },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.buildStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
          self.scene?.advanceVisuals(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      setMix(o2: number, n2: number, he: number) {
        self.mix = normalizeMix(o2, n2, he);
        self.syncAll();
      },
      setHybridBoost(enabled: boolean) {
        self.hybridBoost = Boolean(enabled);
        self.syncAll();
      },
      triggerPurge() {
        self.triggerPurge();
      },
      sendDiver() {
        self.sendDiver();
      },
    };
  }
}

const app = new DepthGasBlenderApp();
void app.boot();
