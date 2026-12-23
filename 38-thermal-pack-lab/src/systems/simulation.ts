import EventEmitter from 'eventemitter3';
import {
  AMBIENT_TEMP_C,
  ORDERS,
  computeReactionPhysics,
  getOrder,
  getPouchMaterial,
  getReagent,
} from '../data/chemistry';
import { persistSaveData } from '../platform';
import type {
  ActivatorId,
  BenchPhase,
  ConsoleButtonId,
  LabEvaluation,
  LabSnapshot,
  OrderCompletion,
  PouchMaterialId,
  PrototypeConfig,
  SaveData,
} from '../types';
import type { LabAudio } from './audio';

const RESET_SEQUENCES: ConsoleButtonId[][] = [
  ['PURGE', 'NEUTRALIZE', 'RESET'],
  ['PURGE', 'VENT', 'NEUTRALIZE', 'RESET'],
  ['VENT', 'PURGE', 'NEUTRALIZE', 'RESET'],
];

export class LabSimulation extends EventEmitter {
  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private phase: BenchPhase = 'mixing';
  private activeOrderId = 'order_01';
  private config: PrototypeConfig = {
    reagentId: 'nh4no3',
    activatorId: 'water',
    fillRatio: 0.65,
    pouchId: 'vinyl',
  };

  private thermalCamOn = true;
  private currentTempC = AMBIENT_TEMP_C;
  private peakTempC = AMBIENT_TEMP_C;
  private pressurePsi = 14;
  private reactionProgress = 0;

  // Drop test internal timer
  private dropElapsed = 0;
  private readonly dropDuration = 1.65;
  private dropEvaluated = false;

  // Chemical leak state
  private leakActive = false;
  private leakReason = '';
  private leakSequence: ConsoleButtonId[] = [];
  private leakStepIndex = 0;
  private leakCounter = 0;

  // Progression
  private score = 0;
  private completedOrders: Record<string, OrderCompletion> = {};
  private lastEvaluation: LabEvaluation | null = null;
  private statusMessage = 'Select a salt & activator, then seal the pouch.';
  private paused = false;

  constructor(private readonly audio: LabAudio) {
    super();
  }

  public hydrate(save: SaveData): void {
    this.score = save.score;
    this.completedOrders = { ...save.completedOrders };
    this.activeOrderId = getOrder(save.activeOrderId).id;
    this.audio.setMuted(save.muted);
    this.emitChange();
  }

  public getSaveData(): SaveData {
    return {
      schemaVersion: 1,
      score: this.score,
      completedOrders: { ...this.completedOrders },
      activeOrderId: this.activeOrderId,
      muted: this.audio.isMuted(),
    };
  }

  public startGame(): void {
    this.audio.unlock();
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.audio.play('click');
    this.resetBenchForOrder();
    this.emitChange();
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public toggleThermalCam(): void {
    this.audio.unlock();
    this.thermalCamOn = !this.thermalCamOn;
    this.audio.play('thermal');
    this.emitChange();
  }

  public toggleMute(): void {
    this.audio.unlock();
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    if (!next) this.audio.play('click');
    this.saveNow();
    this.emitChange();
  }

  public selectOrder(orderId: string): void {
    if (this.leakActive) {
      this.audio.play('error');
      this.statusMessage = 'ALARM ACTIVE: Complete Console Manual Reset before switching orders!';
      this.emitChange();
      return;
    }
    const order = getOrder(orderId);
    this.activeOrderId = order.id;
    this.audio.unlock();
    this.audio.play('click');
    this.resetBenchForOrder();
    this.saveNow();
    this.emitChange();
  }

  public selectNextOrder(): void {
    const idx = ORDERS.findIndex((o) => o.id === this.activeOrderId);
    const next = ORDERS[(idx + 1) % ORDERS.length];
    this.selectOrder(next.id);
  }

  public setReagent(reagentId: string): void {
    if (this.phase !== 'mixing' || this.leakActive) return;
    this.audio.unlock();
    this.config.reagentId = getReagent(reagentId).id;
    this.audio.play('pour');
    this.emit('reagentAdded', this.config.reagentId);
    const r = getReagent(this.config.reagentId);
    this.statusMessage = `Loaded ${r.name} (${r.formula}). Check activator & seal when ready.`;
    this.emitChange();
  }

  public setActivator(activatorId: ActivatorId): void {
    if (this.phase !== 'mixing' || this.leakActive) return;
    this.audio.unlock();
    this.config.activatorId = activatorId;
    this.audio.play('click');
    this.emitChange();
  }

  public setFillRatio(ratio: number): void {
    if (this.phase !== 'mixing' || this.leakActive) return;
    this.audio.unlock();
    this.config.fillRatio = Math.max(0.4, Math.min(1.0, ratio));
    this.audio.play('pour', 0.65);
    this.emit('reagentAdded', this.config.reagentId);
    this.emitChange();
  }

  public setPouchMaterial(pouchId: PouchMaterialId): void {
    if (this.phase !== 'mixing' || this.leakActive) return;
    this.audio.unlock();
    this.config.pouchId = pouchId;
    this.audio.play('click');
    this.emitChange();
  }

  public advanceBenchAction(): void {
    this.audio.unlock();
    if (this.leakActive) {
      this.audio.play('error');
      this.statusMessage = 'Chemical spill detected! Press the highlighted Console Reset buttons.';
      this.emitChange();
      return;
    }

    switch (this.phase) {
      case 'mixing':
        this.sealPouch();
        break;
      case 'sealed':
        this.activatePouch();
        break;
      case 'ready_drop':
        this.startDropTest();
        break;
      case 'evaluated':
        this.resetBenchForOrder();
        this.emitChange();
        break;
      default:
        break;
    }
  }

  public sealPouch(): void {
    if (this.phase !== 'mixing') return;
    this.phase = 'sealed';
    this.audio.play('seal');
    this.statusMessage = 'Pouch heat-sealed! Click "Crush Capsule" or tap the pouch to activate.';
    this.emit('pouchSealed');
    this.emitChange();
  }

  public activatePouch(): void {
    if (this.phase !== 'sealed') return;
    this.phase = 'reacting';
    this.reactionProgress = 0;
    this.currentTempC = AMBIENT_TEMP_C;
    this.pressurePsi = 14;
    this.audio.play('crush');
    const physics = computeReactionPhysics(this.config);
    const reagent = getReagent(this.config.reagentId);

    if (!physics.compatible) {
      this.statusMessage = `No reaction! ${reagent.name} does not react with this activator.`;
    } else if (reagent.type === 'endothermic') {
      this.statusMessage = `Endothermic reaction (+ΔH): absorbing heat from surroundings...`;
    } else {
      this.statusMessage = `Exothermic reaction (-ΔH): releasing heat to surroundings...`;
    }
    this.emit('reactionStarted', physics);
    this.emitChange();
  }

  public startDropTest(): void {
    if (this.phase !== 'ready_drop') return;
    const order = getOrder(this.activeOrderId);
    this.phase = 'dropping';
    this.dropElapsed = 0;
    this.dropEvaluated = false;
    this.audio.play('click');
    this.statusMessage = `Running ${order.dropHeightM.toFixed(1)}m alpine drop endurance test...`;
    this.emit('dropTestStarted', order.dropHeightM);
    this.emitChange();
  }

  public triggerLeak(reason: string): void {
    this.leakActive = true;
    this.phase = 'leaked';
    this.leakReason = reason;
    this.leakSequence = [...RESET_SEQUENCES[this.leakCounter % RESET_SEQUENCES.length]];
    this.leakCounter += 1;
    this.leakStepIndex = 0;
    this.audio.play('rupture');
    this.audio.setAlarmLoop(true);
    this.statusMessage = `SEAL RUPTURE! ${reason} Follow Console Reset sequence!`;
    this.emit('chemicalLeak', reason);
    this.emitChange();
  }

  public pressConsoleButton(btn: ConsoleButtonId): void {
    this.audio.unlock();
    if (!this.leakActive) {
      this.audio.play('click', 0.5);
      return;
    }

    const expected = this.leakSequence[this.leakStepIndex];
    if (btn === expected) {
      this.leakStepIndex += 1;
      if (this.leakStepIndex >= this.leakSequence.length) {
        // Fully reset!
        this.leakActive = false;
        this.leakReason = '';
        this.leakSequence = [];
        this.leakStepIndex = 0;
        this.audio.setAlarmLoop(false);
        this.audio.play('reset_ok');
        this.resetBenchForOrder();
        this.statusMessage = 'Manual reset complete! Bench cleaned & sensors recalibrated.';
        this.emit('leakCleared');
      } else {
        this.audio.play('click');
        const nextStep = this.leakSequence[this.leakStepIndex];
        this.statusMessage = `Diagnostic step cleared. Next: press ${nextStep} on Console.`;
      }
    } else {
      this.audio.play('error');
      this.statusMessage = `Wrong diagnostic button! Press ${expected} next.`;
    }
    this.emitChange();
  }

  public resetBenchForOrder(): void {
    if (this.leakActive) {
      this.audio.setAlarmLoop(false);
      this.leakActive = false;
    }
    this.phase = 'mixing';
    this.currentTempC = AMBIENT_TEMP_C;
    this.peakTempC = AMBIENT_TEMP_C;
    this.pressurePsi = 14;
    this.reactionProgress = 0;
    this.dropElapsed = 0;
    this.dropEvaluated = false;
    this.lastEvaluation = null;
    const order = getOrder(this.activeOrderId);
    this.statusMessage = `${order.title}: ${order.hint}`;
    this.emit('benchReset');
  }

  public step(dtSeconds: number): void {
    if (this.paused || this.screen !== 'playing') return;
    const dt = Math.min(Math.max(dtSeconds, 0), 0.1);

    if (this.phase === 'reacting') {
      const physics = computeReactionPhysics(this.config);
      const speed = physics.compatible ? 0.42 : 0.9;
      this.reactionProgress = Math.min(1, this.reactionProgress + dt * speed);

      // Smooth S-curve after crossing activation energy hill (~0.35)
      const heatBlend =
        this.reactionProgress < 0.25
          ? 0
          : Math.min(1, (this.reactionProgress - 0.25) / 0.75);
      const eased = heatBlend * heatBlend * (3 - 2 * heatBlend);

      this.currentTempC =
        Math.round((AMBIENT_TEMP_C + (physics.peakTempC - AMBIENT_TEMP_C) * eased) * 10) / 10;
      this.peakTempC = this.currentTempC;
      this.pressurePsi = Math.round(14 + (physics.peakPressurePsi - 14) * eased);

      // Check mid-reaction over-pressure rupture
      if (physics.willBurstOnActivation && this.reactionProgress >= 0.72) {
        const pouch = getPouchMaterial(this.config.pouchId);
        this.triggerLeak(
          `Over-pressurized (${this.pressurePsi} PSI > ${pouch.name} ${pouch.maxPressurePsi} PSI limit)!`
        );
        return;
      }

      if (this.reactionProgress >= 1) {
        this.phase = 'ready_drop';
        if (!physics.compatible) {
          this.statusMessage =
            'No chemical reaction occurred (wrong activator). Retest or run Drop Test.';
        } else {
          this.statusMessage = `Reaction complete (${this.currentTempC.toFixed(1)}°C). Run Drop Test to certify!`;
        }
        this.emit('reactionFinished', this.currentTempC);
        this.emitChange();
      } else {
        this.emit('telemetryTick');
      }
    } else if (this.phase === 'dropping') {
      this.dropElapsed += dt;
      const progress = Math.min(1, this.dropElapsed / this.dropDuration);
      this.emit('dropTestProgress', progress);

      // Impact moment at ~62% of drop animation
      if (!this.dropEvaluated && progress >= 0.62) {
        this.dropEvaluated = true;
        const order = getOrder(this.activeOrderId);
        const pouch = getPouchMaterial(this.config.pouchId);
        // Drop survival depends on pouch drop rating AND pressure safety margin
        const pressureRatio = this.pressurePsi / pouch.maxPressurePsi;
        const effectiveDropLimit =
          pressureRatio > 0.88 ? pouch.maxDropMeters * 0.82 : pouch.maxDropMeters;

        if (order.dropHeightM > effectiveDropLimit) {
          this.triggerLeak(
            `Impact rupture at ${order.dropHeightM.toFixed(1)}m (${pouch.name} rated to ${pouch.maxDropMeters.toFixed(1)}m)!`
          );
          return;
        }
        this.audio.play('drop_thud');
        this.emit('dropTestImpact');
      }

      if (progress >= 1) {
        this.evaluatePrototype();
      }
    } else if (this.phase === 'leaked') {
      this.emit('telemetryTick');
    }
  }

  private evaluatePrototype(): void {
    const order = getOrder(this.activeOrderId);
    const reagent = getReagent(this.config.reagentId);
    const physics = computeReactionPhysics(this.config);

    const enthalpyPassed = physics.compatible && reagent.type === order.requiredType;
    const tempPassed =
      this.currentTempC >= order.targetMinC && this.currentTempC <= order.targetMaxC;
    const dropPassed = true; // Survived impact without rupture
    const passed = enthalpyPassed && tempPassed && dropPassed;

    let stars = 0;
    let grade = 'F';
    let pointsAwarded = 0;

    if (passed) {
      const center = (order.targetMinC + order.targetMaxC) / 2;
      const halfSpan = Math.max(1, (order.targetMaxC - order.targetMinC) / 2);
      const accuracy = 1 - Math.abs(this.currentTempC - center) / halfSpan;
      const pouch = getPouchMaterial(this.config.pouchId);
      const safetyMargin = 1 - this.pressurePsi / pouch.maxPressurePsi;

      if (accuracy >= 0.45 && safetyMargin >= 0.18) {
        stars = 3;
        grade = 'A+';
        pointsAwarded = 300;
      } else if (accuracy >= 0.15) {
        stars = 2;
        grade = 'A';
        pointsAwarded = 220;
      } else {
        stars = 1;
        grade = 'B';
        pointsAwarded = 150;
      }

      const prev = this.completedOrders[order.id];
      if (!prev || pointsAwarded > prev.score) {
        this.score += pointsAwarded - (prev?.score ?? 0);
        this.completedOrders[order.id] = {
          stars: Math.max(stars, prev?.stars ?? 0),
          grade,
          bestTempC: this.currentTempC,
          score: pointsAwarded,
        };
      }
      this.audio.play('success');
      this.saveNow();
    } else {
      this.audio.play('error');
    }

    const summary = passed
      ? `Passed all field specs! Endurance Grade ${grade}.`
      : !physics.compatible
        ? 'Failed: Activator did not trigger the selected compound.'
        : !enthalpyPassed
          ? `Failed: Wrong ΔH sign! Order requires ${order.requiredType.toUpperCase()}.`
          : `Failed: Temp ${this.currentTempC.toFixed(1)}°C outside target ${order.targetMinC}°C to ${order.targetMaxC}°C.`;

    this.lastEvaluation = {
      passed,
      tempPassed,
      enthalpyPassed,
      dropPassed,
      measuredTempC: this.currentTempC,
      deltaH: physics.effectiveDeltaH,
      stars,
      grade,
      pointsAwarded,
      summary,
    };
    this.phase = 'evaluated';
    this.statusMessage = summary;
    this.emit('evaluated', this.lastEvaluation);
    this.emitChange();
  }

  public getSnapshot(): LabSnapshot {
    return {
      screen: this.screen,
      phase: this.phase,
      activeOrderId: this.activeOrderId,
      config: { ...this.config },
      thermalCamOn: this.thermalCamOn,
      muted: this.audio.isMuted(),
      currentTempC: this.currentTempC,
      peakTempC: this.peakTempC,
      pressurePsi: this.pressurePsi,
      reactionProgress: this.reactionProgress,
      leakActive: this.leakActive,
      leakReason: this.leakReason,
      leakSequence: [...this.leakSequence],
      leakStepIndex: this.leakStepIndex,
      score: this.score,
      completedOrders: { ...this.completedOrders },
      lastEvaluation: this.lastEvaluation ? { ...this.lastEvaluation } : null,
      statusMessage: this.statusMessage,
    };
  }

  private saveNow(): void {
    persistSaveData(this.getSaveData());
  }

  private emitChange(): void {
    this.emit('change', this.getSnapshot());
  }
}
