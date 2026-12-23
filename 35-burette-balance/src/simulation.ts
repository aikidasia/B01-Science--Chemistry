import { LabAudio } from './audio';
import {
  DROP_VOLUME_ML,
  MAX_BURETTE_ML,
  buildMolarityChoices,
  computeIndicatorColor,
  computePh,
  evaluateShipment,
  getShipment,
} from './chemistry';
import type {
  DraftStreak,
  FallingDrop,
  GameScreen,
  MolarityChoice,
  PhPoint,
  PinkPlume,
  ShipmentConfig,
  ShipmentResult,
  SparkleParticle,
  SwirlRipple,
} from './types';

export interface SimulationCallbacks {
  onScreenChange?: (screen: GameScreen) => void;
  onResultReady?: (result: ShipmentResult) => void;
}

export class TitrationSimulation {
  public screen: GameScreen = 'title';
  public shipmentIndex = 0;
  public shipment: ShipmentConfig = getShipment(0);

  // Titration state
  public volumeAddedMl = 0;
  public pendingDropMl = 0;
  public currentPh = 1.0;
  public phHistory: PhPoint[] = [];

  // Valve state (0 = closed, 0.35 = slow drip, 1.0 = fast stream)
  public valveTarget = 0;
  public valveOpen = 0;
  private streamAccumMl = 0;
  private dripTimer = 0;

  // Visual dynamics
  public elapsed = 0;
  public swirlEnergy = 0;
  public swirlAngle = 0;
  public transientPink = 0;
  public tipGlow = 0;
  public tipPulsePhase = 0;
  public fallingDrops: FallingDrop[] = [];
  public pinkPlumes: PinkPlume[] = [];
  public swirlRipples: SwirlRipple[] = [];
  public sparkles: SparkleParticle[] = [];
  public draftStreaks: DraftStreak[] = [];

  // Stray lab drafts & analytical balance
  public draftActive = false;
  public draftStrength = 0;
  public draftTimer = 0;
  private nextDraftIn = 6.5;
  public shieldTimer = 0;
  public balanceBaseGrams = 98.4; // Empty flask tare + acid mass
  public balanceDisplayGrams = 123.4;
  public balanceWobble = 0;

  // Audio cue guards
  private equivChimed = false;
  private overshootSounded = false;
  private titleDemoTimer = 0;

  // Score & progression
  public score = 0;
  public totalStars = 0;
  public lastResult: ShipmentResult | null = null;
  public molarityChoices: MolarityChoice[] = [];
  public paused = false;

  private audio: LabAudio;
  private callbacks: SimulationCallbacks;

  constructor(audio: LabAudio, callbacks: SimulationCallbacks = {}) {
    this.audio = audio;
    this.callbacks = callbacks;
    this.loadShipment(0, false);
  }

  public loadShipment(index: number, switchToPlaying = true): void {
    this.shipmentIndex = Math.max(0, index);
    this.shipment = getShipment(this.shipmentIndex);
    this.volumeAddedMl = 0;
    this.pendingDropMl = 0;
    this.currentPh = computePh(this.shipment, 0);
    this.phHistory = [{ vMl: 0, ph: this.currentPh }];
    this.valveTarget = 0;
    this.valveOpen = 0;
    this.streamAccumMl = 0;
    this.dripTimer = 0;
    this.swirlEnergy = 0.25;
    this.transientPink = 0;
    this.tipGlow = 0;
    this.fallingDrops = [];
    this.pinkPlumes = [];
    this.swirlRipples = [];
    this.sparkles = [];
    this.draftStreaks = [];
    this.draftActive = false;
    this.draftStrength = 0;
    this.draftTimer = 0;
    this.shieldTimer = 0;
    this.nextDraftIn = this.shipment.draftFrequency > 0 ? 5.5 + (1 - Math.min(1, this.shipment.draftFrequency)) * 5 : 999;
    this.balanceBaseGrams = 98.4 + this.shipment.acidVolumeMl * 1.005;
    this.balanceDisplayGrams = this.balanceBaseGrams;
    this.balanceWobble = 0;
    this.equivChimed = false;
    this.overshootSounded = false;
    this.lastResult = null;
    this.molarityChoices = [];

    if (switchToPlaying) {
      this.setScreen('playing');
    }
  }

  public setScreen(next: GameScreen): void {
    this.screen = next;
    this.callbacks.onScreenChange?.(next);
  }

  public startLab(shipmentIdx = 0): void {
    this.audio.unlock();
    this.audio.play('ui_click', 0.65);
    this.loadShipment(shipmentIdx, true);
  }

  public setValveTarget(target: number, playSfx = false): void {
    const clamped = Math.max(0, Math.min(1, target));
    if (playSfx && Math.abs(clamped - this.valveTarget) > 0.12) {
      this.audio.play('stopcock', 0.55, 0.92 + clamped * 0.22);
    }
    this.valveTarget = clamped;
  }

  public addSingleDrop(): void {
    if (this.screen !== 'playing') return;
    if (this.volumeAddedMl + this.pendingDropMl >= MAX_BURETTE_ML) return;
    this.audio.play('stopcock', 0.35, 1.15);
    this.spawnVisualDrop(DROP_VOLUME_ML);
  }

  public swirlAndSteady(): void {
    if (this.screen !== 'playing') return;
    this.swirlEnergy = Math.min(1.35, this.swirlEnergy + 0.85);
    this.shieldTimer = 4.2;
    this.swirlRipples.push({
      phase: Math.random() * Math.PI * 2,
      amplitude: 1.0,
      life: 0,
      maxLife: 1.2,
    });
    // Swirling rapidly dissolves transient pre-equivalence pink plumes
    this.transientPink *= 0.45;
    for (const p of this.pinkPlumes) {
      p.life += (p.maxLife - p.life) * 0.45;
    }
    this.audio.play('swirl', 0.65);
  }

  public lockEndpoint(): void {
    if (this.screen !== 'playing') return;
    this.valveTarget = 0;
    this.valveOpen = 0;
    // Settle any in-flight droplets immediately so the locked reading is exact
    if (this.fallingDrops.length > 0) {
      for (const d of this.fallingDrops) {
        this.applyVolumeDelta(d.volumeMl, false);
      }
      this.fallingDrops = [];
      this.pendingDropMl = 0;
    }
    this.molarityChoices = buildMolarityChoices(this.shipment, this.volumeAddedMl);
    this.audio.play('ui_click', 0.7);
    this.setScreen('analyze');
  }

  public submitMolarityChoice(choice: MolarityChoice): ShipmentResult {
    const result = evaluateShipment(
      this.shipment,
      this.volumeAddedMl,
      choice.value,
      choice.isCorrect
    );
    this.lastResult = result;
    this.score += result.pointsEarned;
    this.setScreen('result');

    if (result.stars === 3) {
      this.spawnThreeStarBurst();
      this.audio.play('sparkle_3star', 0.85);
    } else if (result.overshotMagenta) {
      this.audio.play('overshoot', 0.7);
    } else {
      this.audio.play('equiv_chime', 0.7);
    }

    this.callbacks.onResultReady?.(result);
    return result;
  }

  public getProximity01(): number {
    const dist = Math.abs(this.shipment.equivalenceMl - this.volumeAddedMl);
    if (this.volumeAddedMl > this.shipment.equivalenceMl + 0.25) {
      return 0;
    }
    return Math.max(0, Math.min(1, 1 - dist / 3.2));
  }

  public getIndicator() {
    return computeIndicatorColor(
      this.shipment,
      this.volumeAddedMl,
      this.currentPh,
      this.transientPink
    );
  }

  private spawnVisualDrop(volumeMl: number): void {
    this.pendingDropMl += volumeMl;
    const draftPush = this.draftActive && this.shieldTimer <= 0 ? (Math.random() - 0.5) * 0.25 : 0;
    this.fallingDrops.push({
      x: 0,
      y: 0, // normalized 0 = burette tip, 1 = liquid surface
      vy: 2.2,
      radius: 3.4 + Math.min(1.6, volumeMl * 12),
      volumeMl,
      wobbleX: draftPush,
    });
  }

  private applyVolumeDelta(deltaMl: number, allowAudio = true): void {
    if (deltaMl <= 0) return;
    this.volumeAddedMl = Math.min(MAX_BURETTE_ML, this.volumeAddedMl + deltaMl);
    this.currentPh = computePh(this.shipment, this.volumeAddedMl);

    const lastPt = this.phHistory[this.phHistory.length - 1];
    if (
      !lastPt ||
      this.volumeAddedMl - lastPt.vMl >= 0.045 ||
      Math.abs(this.currentPh - lastPt.ph) >= 0.12
    ) {
      this.phHistory.push({ vMl: this.volumeAddedMl, ph: this.currentPh });
    }

    // Swirl ripple & transient pink plume near equivalence
    this.swirlEnergy = Math.min(1.2, this.swirlEnergy + 0.12);
    if (this.swirlRipples.length < 6) {
      this.swirlRipples.push({
        phase: Math.random() * Math.PI * 2,
        amplitude: 0.45 + Math.min(0.45, deltaMl * 5),
        life: 0,
        maxLife: 0.75,
      });
    }

    const distBeforeEq = this.shipment.equivalenceMl - this.volumeAddedMl;
    if (distBeforeEq > 0 && distBeforeEq < 3.6) {
      const closeness = 1 - distBeforeEq / 3.6; // 0..1
      this.transientPink = Math.min(0.85, this.transientPink + 0.16 + closeness * 0.35);
      if (this.pinkPlumes.length < 14) {
        this.pinkPlumes.push({
          x: (Math.random() - 0.5) * 0.32,
          y: 0.12 + Math.random() * 0.22,
          radius: 0.16 + closeness * 0.28,
          alpha: 0.35 + closeness * 0.45,
          life: 0,
          maxLife: 0.55 + closeness * 1.45,
          angle: Math.random() * Math.PI * 2,
        });
      }
    }

    const dropsPast = (this.volumeAddedMl - this.shipment.equivalenceMl) / DROP_VOLUME_ML;
    if (allowAudio) {
      this.audio.playDrop(this.getProximity01());
      if (!this.equivChimed && dropsPast >= -1.1 && dropsPast <= 1.6) {
        this.equivChimed = true;
        this.audio.play('equiv_chime', 0.6);
      }
      if (!this.overshootSounded && dropsPast >= 1.85) {
        this.overshootSounded = true;
        this.audio.play('overshoot', 0.65);
      }
    }
  }

  public spawnThreeStarBurst(): void {
    const colors = ['#fde047', '#fbbf24', '#fef08a', '#ffffff', '#f9a8d4'];
    for (let i = 0; i < 68; i++) {
      const angle = (Math.PI * 2 * i) / 68 + (Math.random() - 0.5) * 0.25;
      const speed = 90 + Math.random() * 280;
      this.sparkles.push({
        x: 0, // centered around flask in renderer coords
        y: 0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 65,
        size: 4 + Math.random() * 9,
        alpha: 1,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.95,
        color: colors[i % colors.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 6,
        kind: i % 3 === 0 ? 'star' : 'dot',
      });
    }
    for (let r = 0; r < 3; r++) {
      this.sparkles.push({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 20 + r * 24,
        alpha: 0.85,
        life: -r * 0.14,
        maxLife: 0.85,
        color: '#fde047',
        rotation: 0,
        vRot: 0,
        kind: 'ring',
      });
    }
  }

  public step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(0.05, Math.max(0, dt));
    this.elapsed += clampedDt;
    this.swirlAngle += clampedDt * (1.4 + this.swirlEnergy * 4.5);
    this.swirlEnergy = Math.max(0.08, this.swirlEnergy - clampedDt * 0.42);

    // Title screen gentle ambient animation
    if (this.screen === 'title') {
      this.titleDemoTimer += clampedDt;
      if (this.titleDemoTimer >= 1.35) {
        this.titleDemoTimer = 0;
        this.fallingDrops.push({
          x: 0,
          y: 0,
          vy: 2.0,
          radius: 3.8,
          volumeMl: 0,
          wobbleX: 0,
        });
      }
      this.tipPulsePhase += clampedDt * 2.4;
      this.tipGlow = 0.35 + 0.25 * Math.sin(this.tipPulsePhase);
    }

    // Smooth valve movement
    const valveDiff = this.valveTarget - this.valveOpen;
    this.valveOpen += valveDiff * Math.min(1, clampedDt * 14);
    if (Math.abs(this.valveOpen) < 0.005 && this.valveTarget === 0) {
      this.valveOpen = 0;
    }

    if (this.screen === 'playing') {
      // Continuous valve flow
      if (this.valveOpen > 0.06 && this.volumeAddedMl + this.pendingDropMl < MAX_BURETTE_ML) {
        if (this.valveOpen >= 0.65) {
          // Fast continuous stream: up to 3.4 mL/s
          const rate = 1.2 + (this.valveOpen - 0.65) * 6.3;
          const addMl = rate * clampedDt;
          this.streamAccumMl += addMl;
          if (this.streamAccumMl >= 0.05) {
            const chunk = this.streamAccumMl;
            this.streamAccumMl = 0;
            this.applyVolumeDelta(chunk, true);
          }
        } else {
          // Slow drip mode: 2 to 8 drops/sec
          const dropsPerSec = 1.8 + this.valveOpen * 9.5;
          this.dripTimer += clampedDt * dropsPerSec;
          while (this.dripTimer >= 1.0) {
            this.dripTimer -= 1.0;
            if (this.volumeAddedMl + this.pendingDropMl < MAX_BURETTE_ML) {
              this.spawnVisualDrop(DROP_VOLUME_ML);
            }
          }
        }
      } else {
        this.dripTimer = 0;
        this.streamAccumMl = 0;
      }

      // Warm burette tip equivalence proximity indicator
      const prox = this.getProximity01();
      const pulseSpeed = 2.6 + prox * 6.8;
      this.tipPulsePhase += clampedDt * pulseSpeed;
      const targetGlow = prox > 0.02 ? prox * (0.58 + 0.42 * Math.sin(this.tipPulsePhase)) : 0;
      this.tipGlow += (targetGlow - this.tipGlow) * Math.min(1, clampedDt * 10);

      // Transient pink decay (lingers longer close to equivalence)
      const distBefore = Math.max(0, this.shipment.equivalenceMl - this.volumeAddedMl);
      const decayRate = distBefore < 1.2 ? 0.28 : 0.72;
      this.transientPink = Math.max(0, this.transientPink - clampedDt * decayRate);

      // Draft shield timer
      if (this.shieldTimer > 0) {
        this.shieldTimer = Math.max(0, this.shieldTimer - clampedDt);
      }

      // Stray lab drafts
      this.updateDrafts(clampedDt);

      // Update analytical balance reading
      const trueMass = this.balanceBaseGrams + this.volumeAddedMl * 1.004;
      const shieldDamp = this.shieldTimer > 0 ? 0.08 : 1.0;
      const targetWobble = this.draftActive
        ? Math.sin(this.elapsed * 7.5) * 0.14 * this.draftStrength * shieldDamp +
          Math.cos(this.elapsed * 13.1) * 0.05 * this.draftStrength * shieldDamp
        : Math.sin(this.elapsed * 2.1) * 0.004;
      this.balanceWobble += (targetWobble - this.balanceWobble) * Math.min(1, clampedDt * 8);
      this.balanceDisplayGrams = trueMass + this.balanceWobble;
    }

    // Update falling droplets
    for (let i = this.fallingDrops.length - 1; i >= 0; i--) {
      const d = this.fallingDrops[i];
      d.vy += 9.5 * clampedDt;
      d.y += d.vy * clampedDt;
      d.x += d.wobbleX * clampedDt;
      if (d.y >= 1.0) {
        this.fallingDrops.splice(i, 1);
        if (d.volumeMl > 0) {
          this.pendingDropMl = Math.max(0, this.pendingDropMl - d.volumeMl);
          this.applyVolumeDelta(d.volumeMl, true);
        } else {
          // Title demo splash ripple
          this.swirlRipples.push({
            phase: Math.random() * Math.PI * 2,
            amplitude: 0.45,
            life: 0,
            maxLife: 0.85,
          });
        }
      }
    }

    // Update pink plumes
    for (let i = this.pinkPlumes.length - 1; i >= 0; i--) {
      const p = this.pinkPlumes[i];
      p.life += clampedDt;
      p.radius += clampedDt * 0.18;
      p.angle += clampedDt * (1.2 + this.swirlEnergy * 2.4);
      if (p.life >= p.maxLife) {
        this.pinkPlumes.splice(i, 1);
      }
    }

    // Update swirl ripples
    for (let i = this.swirlRipples.length - 1; i >= 0; i--) {
      const r = this.swirlRipples[i];
      r.life += clampedDt;
      r.phase += clampedDt * 8.5;
      if (r.life >= r.maxLife) {
        this.swirlRipples.splice(i, 1);
      }
    }

    // Update golden sparkle particles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += clampedDt;
      if (s.life < 0) continue;
      if (s.kind === 'ring') {
        s.size += clampedDt * 240;
      } else {
        s.x += s.vx * clampedDt;
        s.y += s.vy * clampedDt;
        s.vy += 190 * clampedDt; // gentle sparkle gravity
        s.vx *= 1 - clampedDt * 1.1;
        s.rotation += s.vRot * clampedDt;
      }
      s.alpha = Math.max(0, 1 - s.life / s.maxLife);
      if (s.life >= s.maxLife) {
        this.sparkles.splice(i, 1);
      }
    }
  }

  private updateDrafts(dt: number): void {
    if (this.shipment.draftFrequency <= 0) return;

    if (!this.draftActive) {
      this.nextDraftIn -= dt;
      if (this.nextDraftIn <= 0) {
        this.draftActive = true;
        this.draftTimer = 2.4 + Math.random() * 1.4;
        this.draftStrength = 0.65 + this.shipment.draftFrequency * 0.55;
        this.audio.play('draft', 0.45);
        for (let i = 0; i < 6; i++) {
          this.draftStreaks.push({
            x: -0.2 - Math.random() * 0.5,
            y: 0.25 + Math.random() * 0.52,
            length: 0.14 + Math.random() * 0.18,
            speed: 0.55 + Math.random() * 0.45,
            alpha: 0.2 + Math.random() * 0.25,
          });
        }
      }
    } else {
      this.draftTimer -= dt;
      if (this.draftTimer <= 0) {
        this.draftActive = false;
        this.draftStrength = 0;
        const baseCooldown = Math.max(4.5, 11.5 - this.shipment.draftFrequency * 5.2);
        this.nextDraftIn = baseCooldown + Math.random() * 3.5;
      }
    }

    for (let i = this.draftStreaks.length - 1; i >= 0; i--) {
      const st = this.draftStreaks[i];
      st.x += st.speed * dt;
      if (st.x > 1.3) {
        this.draftStreaks.splice(i, 1);
      }
    }
  }
}
