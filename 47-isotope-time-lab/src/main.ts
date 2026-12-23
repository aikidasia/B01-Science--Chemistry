import Phaser from 'phaser';
import { AudioManager } from './audio';
import {
  MAX_HALF_LIFE_STEP,
  SPECIMENS,
  STANDARD_CASE_COUNT,
  parentAtomsAtStep,
  parentPercentAtStep,
} from './data/specimens';
import { hidePlatformGamepad, loadSaveData, persistSaveData } from './platform';
import { LabScene } from './scenes/LabScene';
import type { GameHandle, GameStateSnapshot, ScreenMode } from './types';
import { LabUI } from './ui';

class IsotopeTimeLabApp {
  private game!: Phaser.Game;
  private scene!: LabScene;
  private ui: LabUI;
  private audio: AudioManager;

  private screen: ScreenMode = 'title';
  private currentCaseIndex = 0;
  private halfLifeStep = 0;
  private score = 0;
  private solvedIds = new Set<string>();
  private quantumResets = 0;
  private paused = false;

  constructor() {
    this.audio = new AudioManager(false);
    this.ui = new LabUI();
    this.ui.setStartReady(false);

    hidePlatformGamepad();
    this.bindUI();
    this.bindKeyboard();
    this.bootPhaser();
    this.hydrateProgress();
    this.registerWindowHandle();
  }

  private get currentSpecimen() {
    return SPECIMENS[this.currentCaseIndex];
  }

  private get forgeryWingUnlocked(): boolean {
    let standardSolved = 0;
    for (let i = 0; i < STANDARD_CASE_COUNT; i++) {
      if (this.solvedIds.has(SPECIMENS[i].id)) standardSolved++;
    }
    return standardSolved >= STANDARD_CASE_COUNT;
  }

  private bootPhaser(): void {
    this.scene = new LabScene();
    this.scene.setOnReady(() => {
      this.ui.setStartReady(true);
      this.scene.setSpecimen(this.currentSpecimen, this.halfLifeStep);
      this.syncUI();
    });

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: 'game-root',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#1d120c',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.scene],
    };

    this.game = new Phaser.Game(config);

    // Handle WebGL context loss gracefully
    this.game.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }

  private async hydrateProgress(): Promise<void> {
    const save = await loadSaveData();
    this.solvedIds = new Set(save.solvedIds.filter((id) => SPECIMENS.some((s) => s.id === id)));
    this.score = save.score;
    this.audio.setMuted(save.muted);
    this.ui.setMuted(save.muted);
    this.syncUI();
  }

  private saveProgress(): void {
    persistSaveData({
      solvedIds: Array.from(this.solvedIds),
      score: this.score,
      muted: this.audio.isMuted(),
    });
  }

  private bindUI(): void {
    this.ui.on('start', () => this.startGame());
    this.ui.on('stepForward', () => this.stepForward());
    this.ui.on('stepBackward', () => this.stepBackward());
    this.ui.on('lockIn', () => this.submitEstimate());
    this.ui.on('flagForgery', () => this.flagForgery());
    this.ui.on('selectCase', (idx) => this.selectCase(idx));
    this.ui.on('nextCase', () => this.advanceToNextCase());
    this.ui.on('toggleMute', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.ui.setMuted(muted);
      this.saveProgress();
    });
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.startGame();
        }
        return;
      }

      if (this.ui.isModalOpen()) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.ui.hideFactModal();
          this.advanceToNextCase();
        }
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        this.stepForward();
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        this.stepBackward();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.submitEstimate();
      } else if (e.key === 'f' || e.key === 'F') {
        if (this.forgeryWingUnlocked || this.currentSpecimen.wing === 'forgery') {
          e.preventDefault();
          this.flagForgery();
        }
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        this.triggerQuantumReset();
      } else if (e.key === 'm' || e.key === 'M') {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.ui.setMuted(muted);
        this.saveProgress();
      }
    });
  }

  public startGame(): void {
    this.audio.unlock();
    this.screen = 'playing';
    this.ui.showGameplay();
    this.audio.playGeigerClick(0, 0.16);
    this.audio.playGeigerClick(0.06, 0.12);
    this.syncUI();
  }

  public selectCase(index: number): void {
    if (index < 0 || index >= SPECIMENS.length) return;
    const spec = SPECIMENS[index];
    if (spec.wing === 'forgery' && !this.forgeryWingUnlocked) {
      this.ui.showHint(
        `Master all ${STANDARD_CASE_COUNT} standard specimens to unlock the Special Forgery Wing!`,
        'hint'
      );
      return;
    }
    this.audio.unlock();
    this.currentCaseIndex = index;
    this.halfLifeStep = 0;
    this.scene.setSpecimen(spec, 0);
    this.audio.playGeigerClick(0, 0.14);
    this.syncUI();
  }

  public stepForward(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlock();

    if (this.halfLifeStep >= MAX_HALF_LIFE_STEP) {
      this.triggerQuantumReset();
      return;
    }

    const prev = this.halfLifeStep;
    this.halfLifeStep += 1;
    this.scene.setHalfLifeStep(this.halfLifeStep, prev);
    const ratio = parentAtomsAtStep(this.halfLifeStep) / 64;
    this.audio.playClockStep(true, ratio);
    navigator.vibrate?.(10);
    this.syncUI();
  }

  public stepBackward(): void {
    if (this.screen !== 'playing' || this.halfLifeStep <= 0) return;
    this.audio.unlock();

    const prev = this.halfLifeStep;
    this.halfLifeStep -= 1;
    this.scene.setHalfLifeStep(this.halfLifeStep, prev);
    const ratio = parentAtomsAtStep(this.halfLifeStep) / 64;
    this.audio.playClockStep(false, ratio);
    navigator.vibrate?.(8);
    this.syncUI();
  }

  private triggerQuantumReset(): void {
    this.halfLifeStep = 0;
    this.quantumResets += 1;
    this.scene.triggerQuantumReset();
    this.audio.playQuantumReset();
    navigator.vibrate?.(20);
    this.ui.showHint(
      'Quantum Reset! Stepping past 1 atom tunneled all 64 nuclei back to 100% parent state.',
      'quantum'
    );
    this.syncUI();
  }

  public submitEstimate(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlock();
    const spec = this.currentSpecimen;

    // Special handling for Forgery Wing specimens
    if (spec.isForgery) {
      if (this.halfLifeStep === 0) {
        this.ui.showHint(
          '100% parent isotope means 0 half-lives have passed! Click FLAG AS FORGERY to expose this fake.',
          'hint'
        );
      } else {
        this.ui.showHint(
          'Check the Mass-Spec reading! 100% parent remains (0 HL) — step back to 0 HL and Flag as Forgery!',
          'hint'
        );
      }
      this.audio.playHintNudge();
      return;
    }

    if (this.halfLifeStep === spec.targetHalfLives) {
      this.completeSpecimen(spec);
    } else if (this.halfLifeStep < spec.targetHalfLives) {
      this.audio.playHintNudge();
      this.ui.showHint(
        'Too young! Too much parent isotope remains — step forward (+1 HL) to decay more nuclei.',
        'hint'
      );
    } else {
      this.audio.playHintNudge();
      this.ui.showHint(
        'Too old! Too little parent isotope remains — step backward (−1 HL) to match the target curve.',
        'hint'
      );
    }
  }

  public flagForgery(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlock();
    const spec = this.currentSpecimen;

    if (!spec.isForgery) {
      this.audio.playHintNudge();
      this.ui.showHint(
        'Authentic decay signature detected! This artifact is genuine — date its era instead.',
        'hint'
      );
      return;
    }

    if (this.halfLifeStep !== 0) {
      this.audio.playHintNudge();
      this.ui.showHint(
        'Align the clock to 0 HL (100% parent) first to verify zero radioactive decay before flagging!',
        'hint'
      );
      return;
    }

    this.completeSpecimen(spec);
  }

  private completeSpecimen(spec: typeof SPECIMENS[number]): void {
    const wasForgeryUnlocked = this.forgeryWingUnlocked;
    const newlySolved = !this.solvedIds.has(spec.id);

    if (newlySolved) {
      this.solvedIds.add(spec.id);
      this.score += spec.isForgery ? 250 : 150;
      this.saveProgress();
    }

    const justUnlockedForgeryWing = !wasForgeryUnlocked && this.forgeryWingUnlocked;
    const allSolved = this.solvedIds.size >= SPECIMENS.length;

    this.scene.triggerCelebration(spec.isForgery);
    if (spec.isForgery) {
      this.audio.playForgeryBust();
    } else {
      this.audio.playSuccess();
    }
    navigator.vibrate?.(25);

    this.syncUI();
    this.ui.showFactModal({
      specimen: spec,
      justUnlockedForgeryWing,
      allSolved,
    });
  }

  private advanceToNextCase(): void {
    // Pick the next unsolved unlocked case, or cycle sequentially
    const unlockedCount = this.forgeryWingUnlocked ? SPECIMENS.length : STANDARD_CASE_COUNT;
    for (let offset = 1; offset <= unlockedCount; offset++) {
      const candidate = (this.currentCaseIndex + offset) % unlockedCount;
      if (!this.solvedIds.has(SPECIMENS[candidate].id)) {
        this.selectCase(candidate);
        return;
      }
    }
    const nextIdx = (this.currentCaseIndex + 1) % unlockedCount;
    this.selectCase(nextIdx);
  }

  private syncUI(): void {
    this.ui.renderState({
      specimen: this.currentSpecimen,
      step: this.halfLifeStep,
      score: this.score,
      solvedIds: this.solvedIds,
      forgeryWingUnlocked: this.forgeryWingUnlocked,
    });
  }

  private getSnapshot(): GameStateSnapshot {
    const parentAtoms = parentAtomsAtStep(this.halfLifeStep);
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      currentCaseIndex: this.currentCaseIndex,
      currentCaseId: this.currentSpecimen.id,
      halfLifeStep: this.halfLifeStep,
      parentAtoms,
      daughterAtoms: 64 - parentAtoms,
      targetHalfLives: this.currentSpecimen.targetHalfLives,
      solvedCount: this.solvedIds.size,
      totalCases: SPECIMENS.length,
      forgeryWingUnlocked: this.forgeryWingUnlocked,
      quantumResets: this.quantumResets,
      player: {
        caseIndex: this.currentCaseIndex,
        halfLifeStep: this.halfLifeStep,
        parentPercent: parentPercentAtStep(this.halfLifeStep),
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.scene?.stepSimulation(dt);
        }
      },
      pause() {
        self.paused = true;
        self.game?.loop.sleep();
      },
      resume() {
        self.paused = false;
        self.game?.loop.wake();
      },
      stepForward: () => self.stepForward(),
      stepBackward: () => self.stepBackward(),
      submitEstimate: () => self.submitEstimate(),
      flagForgery: () => self.flagForgery(),
      selectCase: (index: number) => self.selectCase(index),
      startGame: () => self.startGame(),
    };
    window.game = handle;
  }
}

document.fonts.ready.finally(() => {
  new IsotopeTimeLabApp();
});
