import { PHASES } from '../data/phases';
import type { GameScreen, PhaseConfig, PipeLeak, ReactorSnapshot } from '../types';

export interface SimCallbacks {
  onYieldFlash?: (bonusPoints: number, bonusCount: number) => void;
  onLeakSpawn?: (leak: PipeLeak) => void;
  onLeakSealed?: (leak: PipeLeak, bonusPoints: number) => void;
  onPhaseClear?: (phaseIndex: number, totalScore: number) => void;
  onVictory?: (totalScore: number) => void;
  onGameOver?: (reason: string, totalScore: number) => void;
  onStressShift?: (direction: 'right' | 'left' | 'catalyst', message: string) => void;
}

export class ChemistrySimulation {
  public screen: GameScreen = 'title';
  public phaseIndex = 0;
  public score = 0;
  public highScore = 0;
  public containmentPct = 100;
  public timeRemainingSec = 95;

  public r1Conc = 2.0;
  public r2Conc = 2.0;
  public prodConc = 1.0;

  public pressureAtm = 1.0;
  public tempC = 550;
  public catalystActive = false;

  public rateFwd = 0.5;
  public rateRev = 0.5;
  public seesawAngle = 0; // radians, + tilts right toward product

  public yieldPct = 20;
  public batchProgressPct = 0;
  public yieldBonusCount = 0;
  public isOptimalYield = false;

  public leaks: PipeLeak[] = [];
  public calloutText = 'Apply Le Chatelier stresses to maximize product yield!';
  public calloutType: 'info' | 'good' | 'warn' | 'catalyst' = 'info';

  private nextLeakId = 1;
  private leakCooldownSec = 9;
  private yieldFlashTimer = 0;
  private optimalStreak = 0;
  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.loadPhase(0, false);
  }

  public get phase(): PhaseConfig {
    return PHASES[Math.min(this.phaseIndex, PHASES.length - 1)];
  }

  public setHighScore(val: number): void {
    if (val > this.highScore) {
      this.highScore = Math.floor(val);
    }
  }

  public startNewGame(): void {
    this.score = 0;
    this.yieldBonusCount = 0;
    this.loadPhase(0, true);
    this.screen = 'playing';
  }

  public startNextPhase(): void {
    if (this.phaseIndex + 1 >= PHASES.length) {
      this.screen = 'victory';
      this.callbacks.onVictory?.(this.score);
      return;
    }
    this.loadPhase(this.phaseIndex + 1, true);
    this.screen = 'playing';
  }

  public loadPhase(index: number, announce: boolean): void {
    this.phaseIndex = Math.max(0, Math.min(PHASES.length - 1, index));
    const p = this.phase;
    this.pressureAtm = p.startPressureAtm;
    this.tempC = p.startTempC;
    this.catalystActive = false;
    this.r1Conc = 2.1;
    this.r2Conc = 2.1;
    this.prodConc = 0.9;
    this.batchProgressPct = 0;
    this.containmentPct = 100;
    this.timeRemainingSec = p.shiftDurationSec;
    this.leaks = [];
    this.leakCooldownSec = Math.max(6.5, p.leakIntervalSec * 0.58);
    this.yieldFlashTimer = 0;
    this.optimalStreak = 0;
    this.seesawAngle = 0;
    this.calloutText = p.hint;
    this.calloutType = 'info';
    this.recomputeRates();
    this.recomputeYield();
    if (announce) {
      this.callbacks.onStressShift?.('right', `${p.code}: ${p.title}`);
    }
  }

  public spikeReactant(which: 1 | 2): void {
    if (this.screen !== 'playing') return;
    const p = this.phase;
    if (which === 1) {
      this.r1Conc = Math.min(6.0, this.r1Conc + 0.95);
      this.setCallout(
        `+${p.reactant1.formula} spiked! Forward rate surges → shifts RIGHT.`,
        'good'
      );
    } else {
      this.r2Conc = Math.min(6.0, this.r2Conc + 0.95);
      this.setCallout(
        `+${p.reactant2.formula} spiked! Forward rate surges → shifts RIGHT.`,
        'good'
      );
    }
    this.recomputeRates();
    this.recomputeYield();
    this.callbacks.onStressShift?.('right', this.calloutText);
  }

  public extractProduct(): void {
    if (this.screen !== 'playing') return;
    const p = this.phase;
    if (this.prodConc < 0.7) {
      this.setCallout(`Low ${p.product.formula} in chamber — build product first!`, 'warn');
      return;
    }
    const harvested = Math.min(0.85, this.prodConc * 0.22);
    this.prodConc = Math.max(0.35, this.prodConc - harvested);
    // Replenish slight feed so total reactor mass stays lively
    this.r1Conc = Math.min(5.8, this.r1Conc + 0.28);
    this.r2Conc = Math.min(5.8, this.r2Conc + 0.28);
    const pts = Math.round(harvested * 110);
    this.addScore(pts);
    this.batchProgressPct = Math.min(100, this.batchProgressPct + harvested * 7.5);
    this.setCallout(
      `Harvested ${p.product.formula} (+${pts})! Lower [${p.product.formula}] pulls equilibrium RIGHT.`,
      'good'
    );
    this.recomputeRates();
    this.recomputeYield();
    this.callbacks.onStressShift?.('right', this.calloutText);
  }

  public setPressure(atm: number): void {
    const next = Math.max(0.5, Math.min(4.0, Math.round(atm * 20) / 20));
    const delta = next - this.pressureAtm;
    if (Math.abs(delta) < 0.01) return;
    this.pressureAtm = next;
    const p = this.phase;
    if (delta > 0) {
      if (p.reactantGasMoles > p.productGasMoles) {
        this.setCallout(
          `Pressure ↑ (${next.toFixed(1)} atm): ${p.reactantGasMoles}→${p.productGasMoles} gas moles shifts RIGHT!`,
          'good'
        );
        this.callbacks.onStressShift?.('right', this.calloutText);
      } else {
        this.setCallout(`Pressure ↑ (${next.toFixed(1)} atm): Shifts toward fewer gas moles.`, 'info');
      }
    } else {
      this.setCallout(
        `Pressure ↓ (${next.toFixed(1)} atm): Expands toward MORE gas moles (${p.reactantGasMoles} mol, LEFT).`,
        'warn'
      );
      this.callbacks.onStressShift?.('left', this.calloutText);
    }
    this.recomputeRates();
  }

  public setTemperature(tempC: number): void {
    const next = Math.max(150, Math.min(700, Math.round(tempC)));
    const delta = next - this.tempC;
    if (Math.abs(delta) < 1) return;
    this.tempC = next;
    const p = this.phase;
    const isExo = p.enthalpyType === 'exothermic';
    if (delta < 0) {
      if (isExo) {
        this.setCallout(
          `Cooled (${next}°C): Exothermic reaction shifts RIGHT toward ${p.product.formula}!`,
          'good'
        );
        this.callbacks.onStressShift?.('right', this.calloutText);
      } else {
        this.setCallout(
          `Cooled (${next}°C): Endothermic reaction shifts LEFT away from ${p.product.formula}!`,
          'warn'
        );
        this.callbacks.onStressShift?.('left', this.calloutText);
      }
    } else {
      if (!isExo) {
        this.setCallout(
          `Heated (${next}°C): Endothermic reaction absorbs heat → shifts RIGHT!`,
          'good'
        );
        this.callbacks.onStressShift?.('right', this.calloutText);
      } else {
        this.setCallout(
          `Heated (${next}°C): Exothermic reaction shifts LEFT toward reactants!`,
          'warn'
        );
        this.callbacks.onStressShift?.('left', this.calloutText);
      }
    }
    this.recomputeRates();
  }

  public toggleCatalyst(): void {
    if (this.screen !== 'playing') return;
    this.catalystActive = !this.catalystActive;
    if (this.catalystActive) {
      this.setCallout(
        'TURBO CATALYST ON: 2.8× faster forward & reverse rates — same final ratio!',
        'catalyst'
      );
      this.callbacks.onStressShift?.('catalyst', this.calloutText);
    } else {
      this.setCallout('Turbo Catalyst OFF: Reaction returns to baseline kinetic speed.', 'info');
    }
    this.recomputeRates();
  }

  public sealLeak(leakId: number): boolean {
    const leak = this.leaks.find((l) => l.id === leakId && !l.sealed);
    if (!leak) return false;
    leak.sealed = true;
    this.leaks = this.leaks.filter((l) => !l.sealed);
    const bonus = 150;
    this.addScore(bonus);
    this.containmentPct = Math.min(100, this.containmentPct + 6);
    this.setCallout(`Pipe leak SEALED! +${bonus} safety bonus — pressure stabilized.`, 'good');
    this.callbacks.onLeakSealed?.(leak, bonus);
    return true;
  }

  public sealFirstActiveLeak(): boolean {
    const first = this.leaks.find((l) => !l.sealed);
    if (!first) return false;
    return this.sealLeak(first.id);
  }

  public step(dtSec: number): void {
    const dt = Math.min(0.1, Math.max(0, dtSec));
    if (dt <= 0) return;

    // Even on title screen, keep gentle kinetic motion alive
    if (this.screen === 'title') {
      this.recomputeRates();
      const targetAngle = Math.sin(performance.now() * 0.0012) * 0.12;
      this.seesawAngle += (targetAngle - this.seesawAngle) * Math.min(1, dt * 4);
      return;
    }

    if (this.screen !== 'playing') return;

    const p = this.phase;

    // 1. Shift timer
    this.timeRemainingSec = Math.max(0, this.timeRemainingSec - dt);
    if (this.timeRemainingSec <= 0) {
      this.screen = 'gameover';
      this.callbacks.onGameOver?.('Shift time expired before batch quota completed.', this.score);
      return;
    }

    // 2. Pipe leak spawning & pressure bleed
    if (this.leaks.length < 2) {
      this.leakCooldownSec -= dt;
      if (this.leakCooldownSec <= 0) {
        this.spawnPipeLeak();
        this.leakCooldownSec = p.leakIntervalSec * (0.85 + Math.random() * 0.3);
      }
    }

    if (this.leaks.length > 0) {
      for (const leak of this.leaks) {
        leak.ageSec += dt;
        leak.severity = Math.min(1, 0.35 + leak.ageSec * 0.08);
      }
      const totalLeakDrag = this.leaks.length;
      // Bleed pressure & lose chemicals
      this.pressureAtm = Math.max(0.5, this.pressureAtm - 0.28 * totalLeakDrag * dt);
      this.prodConc = Math.max(0.25, this.prodConc - 0.14 * totalLeakDrag * dt);
      this.r1Conc = Math.max(0.35, this.r1Conc - 0.08 * totalLeakDrag * dt);
      this.containmentPct = Math.max(0, this.containmentPct - 5.2 * totalLeakDrag * dt);

      if (this.containmentPct <= 0) {
        this.screen = 'gameover';
        this.callbacks.onGameOver?.('Containment lost due to unsealed pipe leaks!', this.score);
        return;
      }
    }

    // 3. Reaction kinetics integration (Le Chatelier's Principle)
    this.recomputeRates();
    const netRate = this.rateFwd - this.rateRev;
    const stepSpeed = 0.26; // Tuned for satisfying ~2-4s equilibration (or ~1s with catalyst)
    const dXi = netRate * stepSpeed * dt;

    // Stoichiometric conservation with gentle clamping
    const maxForward = Math.min(this.r1Conc - 0.12, this.r2Conc - 0.12);
    const maxReverse = this.prodConc - 0.12;
    const clampedDXi =
      dXi > 0 ? Math.min(dXi, Math.max(0, maxForward)) : Math.max(dXi, -Math.max(0, maxReverse));

    this.r1Conc = Math.max(0.12, Math.min(6.5, this.r1Conc - clampedDXi * 0.55));
    this.r2Conc = Math.max(0.12, Math.min(6.5, this.r2Conc - clampedDXi * 0.55));
    this.prodConc = Math.max(0.12, Math.min(8.5, this.prodConc + clampedDXi * 1.1));

    // Gentle passive feed-line replenishment so reactor never starves completely
    if (this.r1Conc + this.r2Conc + this.prodConc < 4.5) {
      this.r1Conc += 0.12 * dt;
      this.r2Conc += 0.12 * dt;
    }

    // 4. Seesaw tilt dynamics: tilts right (+rad) when r_fwd > r_rev, levels at equilibrium
    const rateSum = Math.max(0.15, this.rateFwd + this.rateRev);
    const imbalance = (this.rateFwd - this.rateRev) / rateSum; // [-1..1]
    const targetAngle = Math.tanh(imbalance * 1.65) * 0.36; // up to ~20 deg
    this.seesawAngle += (targetAngle - this.seesawAngle) * Math.min(1, dt * 6.5);

    // 5. Recompute yield & optimal bonus progress
    this.recomputeYield();
    const wasOptimal = this.isOptimalYield;
    this.isOptimalYield = this.yieldPct >= p.targetYieldPct && this.leaks.length === 0;

    if (this.isOptimalYield) {
      const surplus = Math.max(0, this.yieldPct - p.targetYieldPct);
      const speedBonus = this.catalystActive ? 1.32 : 1.0;
      const fillRate = (9.5 + surplus * 0.45) * speedBonus;
      this.batchProgressPct = Math.min(100, this.batchProgressPct + fillRate * dt);
      this.addScore((18 + surplus * 1.5) * dt);

      this.yieldFlashTimer += dt;
      if (!wasOptimal || this.yieldFlashTimer >= 2.3) {
        this.yieldFlashTimer = 0;
        this.optimalStreak += 1;
        this.yieldBonusCount += 1;
        const bonusPts = 100 + Math.min(150, (this.optimalStreak - 1) * 25);
        this.addScore(bonusPts);
        this.callbacks.onYieldFlash?.(bonusPts, this.yieldBonusCount);
      }

      if (this.batchProgressPct >= 100) {
        const timeBonus = Math.round(this.timeRemainingSec * 15);
        this.addScore(350 + timeBonus);
        if (this.phaseIndex + 1 >= PHASES.length) {
          this.screen = 'victory';
          this.callbacks.onVictory?.(this.score);
        } else {
          this.screen = 'phase_clear';
          this.callbacks.onPhaseClear?.(this.phaseIndex, this.score);
        }
      }
    } else {
      this.yieldFlashTimer = Math.max(0, this.yieldFlashTimer - dt * 0.5);
      if (this.yieldPct < p.targetYieldPct - 8) {
        this.optimalStreak = 0;
      }
    }
  }

  private spawnPipeLeak(): void {
    const usedPipes = new Set(this.leaks.map((l) => l.pipe));
    const pipe: 'top' | 'bottom' =
      usedPipes.has('top') ? 'bottom' : usedPipes.has('bottom') ? 'top' : Math.random() < 0.5 ? 'top' : 'bottom';
    const leak: PipeLeak = {
      id: this.nextLeakId++,
      pipe,
      normX: 0.22 + Math.random() * 0.56,
      severity: 0.35,
      ageSec: 0,
      sealed: false,
    };
    this.leaks.push(leak);
    this.setCallout('ALERT: Pipe leak detected! Tap the flashing valve to seal pressure!', 'warn');
    this.callbacks.onLeakSpawn?.(leak);
  }

  private recomputeRates(): void {
    const p = this.phase;
    // van 't Hoff equilibrium constant K_eq(T)
    const tempDelta = p.enthalpyType === 'exothermic' ? p.neutralTempC - this.tempC : this.tempC - p.neutralTempC;
    const kEq = Math.max(0.14, Math.min(9.5, Math.exp(tempDelta / 138)));

    // Arrhenius kinetic speed k(T): higher T speeds BOTH forward & reverse rates
    const normT = Math.max(0, (this.tempC - 150) / 550);
    const arrhenius = 0.3 + 1.55 * Math.pow(normT, 1.18);

    // Pressure compression factor: favors side with FEWER gas moles
    const pNorm = this.pressureAtm / 1.4;
    const fwdPress = Math.pow(pNorm, p.reactantGasMoles * 0.52);
    const revPress = Math.pow(pNorm, p.productGasMoles * 0.52);

    // Catalyst multiplies BOTH forward & reverse rates identically (2.8x) -> zero equilibrium shift!
    const catMult = this.catalystActive ? 2.8 : 1.0;

    const r1Act = Math.max(0.08, this.r1Conc);
    const r2Act = Math.max(0.08, this.r2Conc);
    const pAct = Math.max(0.08, this.prodConc);

    this.rateFwd = catMult * arrhenius * kEq * fwdPress * Math.pow(r1Act * r2Act, 0.55) * 0.42;
    this.rateRev = catMult * arrhenius * revPress * Math.pow(pAct, 1.1) * 0.65;
  }

  private recomputeYield(): void {
    const total = this.r1Conc + this.r2Conc + this.prodConc;
    if (total <= 0.001) {
      this.yieldPct = 0;
      return;
    }
    const raw = (this.prodConc / total) * 100;
    this.yieldPct = Math.max(0, Math.min(99, raw));
  }

  private addScore(points: number): void {
    this.score = Math.round(this.score + points);
    if (this.score > this.highScore) {
      this.highScore = this.score;
    }
  }

  private setCallout(text: string, type: 'info' | 'good' | 'warn' | 'catalyst'): void {
    this.calloutText = text;
    this.calloutType = type;
  }

  public getSnapshot(): ReactorSnapshot {
    const p = this.phase;
    return {
      screen: this.screen,
      phaseIndex: this.phaseIndex,
      phaseTitle: p.title,
      score: Math.round(this.score),
      highScore: Math.round(this.highScore),
      lives: Math.max(0, Math.ceil(this.containmentPct / 34)),
      containmentPct: Math.round(this.containmentPct),
      timeRemainingSec: Math.round(this.timeRemainingSec * 10) / 10,
      r1Conc: Math.round(this.r1Conc * 100) / 100,
      r2Conc: Math.round(this.r2Conc * 100) / 100,
      prodConc: Math.round(this.prodConc * 100) / 100,
      yieldPct: Math.round(this.yieldPct * 10) / 10,
      targetYieldPct: p.targetYieldPct,
      batchProgressPct: Math.round(this.batchProgressPct * 10) / 10,
      yieldBonusCount: this.yieldBonusCount,
      pressureAtm: Math.round(this.pressureAtm * 100) / 100,
      tempC: Math.round(this.tempC),
      catalystActive: this.catalystActive,
      rateFwd: Math.round(this.rateFwd * 100) / 100,
      rateRev: Math.round(this.rateRev * 100) / 100,
      seesawAngle: Math.round(this.seesawAngle * 1000) / 1000,
      isOptimalYield: this.isOptimalYield,
      activeLeaks: this.leaks.length,
      calloutText: this.calloutText,
      calloutType: this.calloutType,
      player: {
        x: 0.5,
        y: 0.5,
        catalystActive: this.catalystActive,
        pressureAtm: Math.round(this.pressureAtm * 100) / 100,
        tempC: Math.round(this.tempC),
      },
    };
  }
}
