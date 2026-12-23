import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { AudioManager, SfxName } from './audio';
import { getCaseDefinition, shuffleArray, TUBE_LABELS } from './chemistry';
import { PlatformAdapter } from './platform';
import { LabScene } from './scenes/LabScene';
import {
  GameMode,
  GameSnapshot,
  ReactionResult,
  ScoreBreakdown,
  ScreenState,
  TubeState,
} from './types';
import { LabUI } from './ui/LabUI';

class PrecipitateDetectiveApp {
  private bus = new EventEmitter();
  private audio = new AudioManager();
  private platform = new PlatformAdapter();
  private ui = new LabUI(this.bus);
  private phaserGame: Phaser.Game | null = null;
  private labScene: LabScene | null = null;

  private screen: ScreenState = 'title';
  private mode: GameMode = 'case';
  private caseNumber = 1;
  private caseTitle = '';
  private score = 0;
  private dropsUsed = 0;
  private restocksUsed = 0;
  private wrongGuesses = 0;
  private timeRemaining = 90;
  private streak = 0;
  private paused = false;

  private tubes: TubeState[] = [];
  private timerIntervalId: number | null = null;
  private lastTickMs = 0;

  async boot(): Promise<void> {
    // Wait for offline OFL fonts before creating Phaser text
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // Continue safely
    }

    // Unlock audio on first pointer or key interaction
    const unlockOnce = () => {
      this.audio.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    this.bindBusEvents();
    this.registerGameHandle();

    // Hydrate saved records asynchronously without blocking boot
    this.platform.hydrate().then((records) => {
      this.audio.setMuted(records.muted);
      this.ui.setRecords(records);
      this.platform.registerAutoSave();
    });

    // Boot Phaser 4 with RESIZE scale & crisp mipmap filtering
    const container = document.getElementById('phaser-container')!;
    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#0e161f',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
        width: '100%',
        height: '100%',
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
        pixelArt: false,
      },
      scene: [LabScene],
    });

    // Handle WebGL context loss gracefully
    this.phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    this.phaserGame.scene.start('LabScene', { bus: this.bus });

    // Start 20 Hz timer loop for Endless Mode countdown
    this.lastTickMs = performance.now();
    this.timerIntervalId = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min((now - this.lastTickMs) / 1000, 0.25);
      this.lastTickMs = now;
      this.tickTimer(dt);
    }, 50);
  }

  private bindBusEvents(): void {
    this.bus.on('scene:ready', () => {
      this.labScene = this.phaserGame?.scene.getScene('LabScene') as LabScene;
      this.ui.setScreen('title');
    });

    this.bus.on('sfx:play', (name: SfxName) => {
      this.audio.play(name);
    });

    this.bus.on('ui:start', (mode: GameMode) => {
      this.audio.unlock();
      this.audio.play('click');
      this.startRun(mode);
    });

    this.bus.on('ui:menu', () => {
      this.audio.play('click');
      this.screen = 'title';
      this.labScene?.setPlaying(false);
      this.ui.setScreen('title');
      this.ui.setRecords(this.platform.getRecords());
    });

    this.bus.on('ui:toggleMute', () => {
      const muted = this.audio.toggleMute();
      this.ui.setMuteLabel(muted);
      this.platform.saveRecords({ muted });
    });

    this.bus.on('ui:restock', () => {
      if (this.screen !== 'playing') return;
      this.restocksUsed += 1;
      this.score = Math.max(0, this.score - 50);
      this.labScene?.restockAllVials();
      this.audio.play('restock');
      this.ui.updateHud(this.score, this.dropsUsed, this.timeRemaining, this.mode);
      this.ui.setObservationBanner(
        '#fbbf24',
        'Fresh dropper vials restocked (5 drops each). Reagent penalty: -50 pts.'
      );
    });

    this.bus.on('ui:wash', () => {
      if (this.screen !== 'playing') return;
      this.labScene?.washPlate();
      this.audio.play('restock');
      this.ui.updateWellObservations(this.labScene?.getWellResults() ?? []);
      this.ui.setObservationBanner('#7dd3fc', 'Glass spot plate rinsed clean.');
    });

    this.bus.on('ui:assignmentsChanged', (assignments: (string | null)[]) => {
      this.labScene?.updateAssignments(assignments);
    });

    this.bus.on('ui:submit', (assignments: (string | null)[]) => {
      this.handleSubmitDiagnosis(assignments);
    });

    this.bus.on('ui:nextCase', () => {
      this.audio.play('click');
      if (this.screen === 'gameover') {
        this.startRun('endless');
      } else {
        this.caseNumber += 1;
        this.loadCase();
      }
    });

    this.bus.on('tube:selected', (index: number | null) => {
      if (index !== null) {
        this.ui.setObservationBanner(
          '#38bdf8',
          `Pipette loaded with Tube ${TUBE_LABELS[index]}. Tap a well in row or column ${TUBE_LABELS[index]} to dispense.`
        );
      }
    });

    this.bus.on('vial:empty', (index: number) => {
      this.audio.play('error');
      this.ui.setObservationBanner(
        '#fb7185',
        `Tube ${TUBE_LABELS[index]} is empty! Click "Fresh Vials (-50)" to restock.`
      );
    });

    this.bus.on('drop:dispensed', () => {
      this.dropsUsed += 1;
      this.ui.updateHud(this.score, this.dropsUsed, this.timeRemaining, this.mode);
    });

    this.bus.on('well:hint', (payload: { message: string }) => {
      this.ui.setObservationBanner('#fbbf24', payload.message);
    });

    this.bus.on(
      'well:inspect',
      (payload: { row: number; col: number; result: ReactionResult }) => {
        const pair = `${TUBE_LABELS[payload.row]}+${TUBE_LABELS[payload.col]}`;
        this.ui.setObservationBanner(
          payload.result.cssColor,
          `Well ${pair}: ${payload.result.colorLabel}`
        );
      }
    );

    this.bus.on(
      'well:reacted',
      (payload: { row: number; col: number; result: ReactionResult }) => {
        const pair = `${TUBE_LABELS[payload.row]}+${TUBE_LABELS[payload.col]}`;
        const msg = payload.result.hasPrecipitate
          ? `Well ${pair}: ${payload.result.colorLabel} formed!`
          : `Well ${pair}: Clear solution — No Reaction (NR).`;
        this.ui.setObservationBanner(payload.result.cssColor, msg);
        this.ui.updateWellObservations(this.labScene?.getWellResults() ?? []);
      }
    );
  }

  public startRun(mode: GameMode): void {
    this.mode = mode;
    this.caseNumber = 1;
    this.score = 0;
    this.streak = 0;
    this.timeRemaining = mode === 'endless' ? 90 : 0;
    this.loadCase();
  }

  private loadCase(): void {
    const def = getCaseDefinition(this.caseNumber, this.mode === 'endless');
    this.caseTitle = def.title;
    this.dropsUsed = 0;
    this.restocksUsed = 0;
    this.wrongGuesses = 0;

    // Shuffle which tube (A-F) gets which compound
    const shuffled = shuffleArray(def.compoundIds);
    this.tubes = shuffled.map((compoundId, idx) => ({
      index: idx,
      label: TUBE_LABELS[idx],
      compoundId,
      dropsRemaining: 5,
      maxDrops: 5,
    }));

    // Present suspect formulas in a clean alphabetical order so order gives no hint
    const suspectList = def.compoundIds.slice().sort();

    this.screen = 'playing';
    this.labScene?.startNewCase(this.tubes);
    this.ui.setupCase(this.mode, this.caseNumber, this.caseTitle, suspectList);
    this.ui.updateHud(this.score, this.dropsUsed, this.timeRemaining, this.mode);
    this.ui.setScreen('playing');
  }

  private handleSubmitDiagnosis(assignments: (string | null)[]): void {
    if (this.screen !== 'playing') return;
    if (assignments.some((a) => !a)) {
      this.ui.setDiagnosisFeedback('Assign all 6 test tubes before submitting.');
      return;
    }

    let correctCount = 0;
    for (let i = 0; i < 6; i++) {
      if (assignments[i] === this.tubes[i].compoundId) {
        correctCount++;
      }
    }

    if (correctCount === 6) {
      // CASE SOLVED!
      this.screen = 'solved';
      this.streak += 1;
      this.labScene?.setPlaying(false);
      this.labScene?.playVictoryCelebration();
      this.audio.play('chime_correct');

      const baseScore = 500;
      // Fewer drops used -> higher reagent efficiency bonus (max 300 pts for <= 12 drops)
      const efficiencyBonus = Math.max(0, 300 - Math.max(0, this.dropsUsed - 10) * 15);
      const timeBonus = this.mode === 'endless' ? Math.round(this.timeRemaining * 3) : 0;
      const restockPenalty = this.restocksUsed * 50;
      const wrongGuessPenalty = this.wrongGuesses * 75;
      const caseTotal = Math.max(
        100,
        baseScore + efficiencyBonus + timeBonus - restockPenalty - wrongGuessPenalty
      );

      this.score += caseTotal;
      if (this.mode === 'endless') {
        this.timeRemaining = Math.min(120, this.timeRemaining + 35);
      }

      const breakdown: ScoreBreakdown = {
        baseScore,
        efficiencyBonus,
        timeBonus,
        restockPenalty,
        wrongGuessPenalty,
        caseTotal,
      };

      // Persist lifetime records
      const rec = this.platform.getRecords();
      this.platform.saveRecords({
        casesSolvedTotal: rec.casesSolvedTotal + 1,
        bestCaseScore:
          this.mode === 'case' ? Math.max(rec.bestCaseScore, this.score) : rec.bestCaseScore,
        bestEndlessScore:
          this.mode === 'endless'
            ? Math.max(rec.bestEndlessScore, this.score)
            : rec.bestEndlessScore,
        endlessBestStreak:
          this.mode === 'endless'
            ? Math.max(rec.endlessBestStreak, this.streak)
            : rec.endlessBestStreak,
      });

      this.ui.updateHud(this.score, this.dropsUsed, this.timeRemaining, this.mode);
      this.ui.showCaseSolved(
        this.mode,
        this.caseNumber,
        this.caseTitle,
        this.tubes,
        breakdown,
        this.score
      );
    } else {
      // Wrong submission
      this.wrongGuesses += 1;
      this.score = Math.max(0, this.score - 75);
      if (this.mode === 'endless') {
        this.timeRemaining = Math.max(1, this.timeRemaining - 8);
      }
      this.audio.play('error');
      this.labScene?.triggerFlash(0xfb7185, 0.2);
      this.ui.updateHud(this.score, this.dropsUsed, this.timeRemaining, this.mode);
      const penaltyNote = this.mode === 'endless' ? ' (-75 pts, -8s)' : ' (-75 pts)';
      this.ui.setDiagnosisFeedback(
        `${correctCount} / 6 tubes matched${penaltyNote}. Re-check precipitates!`,
        true
      );
    }
  }

  private tickTimer(dt: number): void {
    if (this.paused || this.screen !== 'playing' || this.mode !== 'endless') return;
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    this.ui.updateHud(this.score, this.dropsUsed, this.timeRemaining, this.mode);

    if (this.timeRemaining <= 0) {
      this.screen = 'gameover';
      this.labScene?.setPlaying(false);
      this.audio.play('error');

      const rec = this.platform.getRecords();
      const bestEndless = Math.max(rec.bestEndlessScore, this.score);
      this.platform.saveRecords({
        bestEndlessScore: bestEndless,
        endlessBestStreak: Math.max(rec.endlessBestStreak, this.streak),
      });

      this.ui.showEndlessGameOver(this.streak, this.score, bestEndless, this.tubes);
    }
  }

  private getSnapshot(): GameSnapshot {
    const assignments = this.ui.getAssignments();
    return {
      screen: this.screen,
      mode: this.mode,
      caseNumber: this.caseNumber,
      caseTitle: this.caseTitle,
      score: this.score,
      dropsUsed: this.dropsUsed,
      restocksUsed: this.restocksUsed,
      timeRemaining: Math.round(this.timeRemaining * 10) / 10,
      streak: this.streak,
      selectedTube: this.labScene?.getSelectedTube() ?? null,
      assignedCount: assignments.filter((a) => a !== null).length,
      lives: 1,
      player: this.labScene?.getPipettePosition() ?? { x: 0, y: 0 },
    };
  }

  private registerGameHandle(): void {
    const self = this;
    window.game = {
      get state(): GameSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.tickTimer(dt);
        }
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      startCase(): void {
        self.startRun('case');
      },
      startEndless(): void {
        self.startRun('endless');
      },
      getTubeAssignments(): Record<string, string | null> {
        const arr = self.ui.getAssignments();
        const out: Record<string, string | null> = {};
        TUBE_LABELS.forEach((lbl, idx) => {
          out[lbl] = arr[idx] ?? null;
        });
        return out;
      },
    };
  }
}

const app = new PrecipitateDetectiveApp();
app.boot();
