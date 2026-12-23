import type {
  PurificationStageId,
  PurificationStageState,
  SimEvent,
  SimSnapshot,
  SynthesisRecipe,
  UpgradeLevels,
} from './types';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export class ProcessSim {
  private recipe: SynthesisRecipe;
  private upgrades: UpgradeLevels;

  private elapsedSec = 0;
  private reactionProgress = 0; // 0..1 of theoretical reactant consumed
  private temperature = 52;
  private targetTemp = 72;
  private stirRate = 420;
  private pressure = 24;
  private purity = 42;

  private cleanProductG = 0;      // grams of cleanly synthesized product before filtration penalty
  private sideReactionLossG = 0;  // grams lost to thermal side reactions
  private spillLossG = 0;         // grams lost to high-stir splashing
  private boiloverLossG = 0;      // grams lost to pressure boilover

  private overheated = false;
  private coolingCooldown = 0;
  private coolingActiveTimer = 0;
  private autoValvePulse = 0;
  private thermalSpikeTimer = 0;
  private nextSpikeAt = 15;
  private finished = false;
  private grantEarned = 0;
  private statusMessage = 'Dial temperature & stir into the green zone.';

  private stages: PurificationStageState[] = [];
  private spillEventCooldown = 0;
  private sideEventCooldown = 0;

  constructor(recipe: SynthesisRecipe, upgrades: UpgradeLevels) {
    this.recipe = recipe;
    this.upgrades = { ...upgrades };
    this.reset(recipe, upgrades);
  }

  public reset(recipe: SynthesisRecipe, upgrades: UpgradeLevels): void {
    this.recipe = recipe;
    this.upgrades = { ...upgrades };
    this.elapsedSec = 0;
    this.reactionProgress = 0;
    this.temperature = recipe.tempSweetMin - 12;
    this.targetTemp = Math.round((recipe.tempSweetMin + recipe.tempSweetMax) * 0.5) - 6;
    this.stirRate = Math.round((recipe.stirSweetMin + recipe.stirSweetMax) * 0.5) - 40;
    this.pressure = 22;
    this.purity = 40;

    this.cleanProductG = 0;
    this.sideReactionLossG = 0;
    this.spillLossG = 0;
    this.boiloverLossG = 0;

    this.overheated = false;
    this.coolingCooldown = 0;
    this.coolingActiveTimer = 0;
    this.autoValvePulse = 0;
    this.thermalSpikeTimer = 0;
    this.nextSpikeAt = recipe.isWarmup ? 18 : Math.max(9, recipe.spikeIntervalSec);
    this.finished = false;
    this.grantEarned = 0;
    this.spillEventCooldown = 0;
    this.sideEventCooldown = 0;
    this.statusMessage = recipe.isWarmup
      ? 'Warmup: Keep Temp & Stir in green zones, purify cleanly!'
      : `Synthesizing ${recipe.name}: Hold >90% yield without overheating!`;

    this.stages = [
      { id: 0, name: '1. FILTER', unlockProgress: 0.25, completed: false, active: false, progress: 0, cleanBonus: false },
      { id: 1, name: '2. WASH', unlockProgress: 0.55, completed: false, active: false, progress: 0, cleanBonus: false },
      { id: 2, name: '3. DRY', unlockProgress: 0.80, completed: false, active: false, progress: 0, cleanBonus: false },
    ];
  }

  public getRecipe(): SynthesisRecipe {
    return this.recipe;
  }

  public setTargetTemp(temp: number): void {
    this.targetTemp = clamp(temp, this.recipe.tempMin, this.recipe.tempMax);
  }

  public setStirRate(rpm: number): void {
    this.stirRate = clamp(rpm, this.recipe.stirMin, this.recipe.stirMax);
  }

  public triggerCoolingCoils(): SimEvent | null {
    if (this.finished || this.coolingCooldown > 0) return null;
    const condenserLvl = this.upgrades.condenser;
    this.coolingActiveTimer = 2.6;
    this.coolingCooldown = Math.max(3.0, 5.5 - condenserLvl * 1.1);
    this.thermalSpikeTimer = 0;
    this.temperature = Math.max(this.recipe.tempMin + 6, this.temperature - (18 + condenserLvl * 4));
    this.pressure = Math.max(15, this.pressure - (32 + condenserLvl * 7));
    this.statusMessage = 'CRYO COOLING COILS ENGAGED — Pressure stabilized!';
    return {
      type: 'cooling_activated',
      message: 'Backup Cooling Coils Engaged!',
    };
  }

  public triggerPurificationStage(stageId: PurificationStageId): SimEvent | null {
    if (this.finished) return null;
    const stage = this.stages[stageId];
    if (!stage || stage.completed || stage.active) return null;
    // Must complete previous stage first
    if (stageId > 0 && !this.stages[stageId - 1].completed) {
      this.statusMessage = `Complete ${this.stages[stageId - 1].name} first!`;
      return null;
    }
    stage.active = true;
    stage.cleanBonus = this.reactionProgress >= stage.unlockProgress;
    this.statusMessage = stage.cleanBonus
      ? `Running ${stage.name} at optimal readiness...`
      : `Rushing ${stage.name} early — partial filtration!`;
    return null;
  }

  public step(dt: number): SimEvent[] {
    const events: SimEvent[] = [];
    if (this.finished || dt <= 0) return events;

    const r = this.recipe;
    const clampedDt = Math.min(dt, 0.25);
    this.elapsedSec += clampedDt;
    this.coolingCooldown = Math.max(0, this.coolingCooldown - clampedDt);
    this.coolingActiveTimer = Math.max(0, this.coolingActiveTimer - clampedDt);
    this.autoValvePulse = Math.max(0, this.autoValvePulse - clampedDt);
    this.spillEventCooldown = Math.max(0, this.spillEventCooldown - clampedDt);
    this.sideEventCooldown = Math.max(0, this.sideEventCooldown - clampedDt);

    // Exothermic thermal spike scheduler
    if (this.elapsedSec >= this.nextSpikeAt && this.reactionProgress < 0.96) {
      this.thermalSpikeTimer = r.isWarmup ? 3.5 : 4.2;
      this.nextSpikeAt = this.elapsedSec + r.spikeIntervalSec + (r.isWarmup ? 3 : 0);
      this.statusMessage = 'EXOTHERMIC SPIKE! Slam Backup Cooling Coils!';
      events.push({
        type: 'thermal_spike',
        message: 'Thermal Runaway Spike!',
      });
    }

    // Temperature dynamics
    const tempFollow = 1.45;
    let dTemp = (this.targetTemp - this.temperature) * tempFollow;

    // Exothermic heat generation proportional to reaction rate
    const inTempBand = this.temperature >= r.tempSweetMin - 10;
    if (inTempBand && this.reactionProgress < 1) {
      dTemp += r.exothermicRate * 2.4;
    }
    if (this.thermalSpikeTimer > 0) {
      this.thermalSpikeTimer = Math.max(0, this.thermalSpikeTimer - clampedDt);
      dTemp += r.spikeStrength * 0.42;
    }
    if (this.coolingActiveTimer > 0) {
      dTemp -= 14 + this.upgrades.condenser * 3;
    }

    this.temperature = clamp(this.temperature + dTemp * clampedDt, r.tempMin, r.tempMax);

    // Pressure dynamics
    const tempOverSweet = Math.max(0, this.temperature - r.tempSweetMax);
    const baselinePressure = 24 + ((this.temperature - r.tempMin) / (r.tempMax - r.tempMin)) * 38;
    let dPressure = (baselinePressure - this.pressure) * 0.95;

    if (tempOverSweet > 0) {
      dPressure += tempOverSweet * (r.isWarmup ? 0.52 : 0.85);
    }
    if (this.thermalSpikeTimer > 0) {
      dPressure += r.spikeStrength * 0.58;
    }
    if (this.coolingActiveTimer > 0) {
      dPressure -= 24 + this.upgrades.condenser * 5;
    }

    // Automated Valves smart regulator kicks in whenever pressure climbs toward danger
    if (this.upgrades.autoValve > 0 && this.pressure > r.pressureDanger - 12) {
      const damping = this.upgrades.autoValve * (r.isWarmup ? 7.5 : 8.5);
      dPressure -= damping;
      if (this.pressure > r.pressureDanger - 6 && this.autoValvePulse <= 0.05) {
        this.autoValvePulse = 0.75;
        events.push({
          type: 'auto_valve_trigger',
          message: `Auto-Valve Lv.${this.upgrades.autoValve} venting pressure`,
        });
      }
    }

    this.pressure = clamp(this.pressure + dPressure * clampedDt, 10, r.pressureMax);

    // Boilover check
    if (this.pressure >= r.pressureMax - 0.5) {
      this.overheated = true;
      const loss = r.theoreticalGrams * (r.isWarmup ? 0.07 : 0.11);
      this.boiloverLossG += loss;
      this.cleanProductG = Math.max(0, this.cleanProductG - loss);
      this.pressure = r.pressureDanger - 16;
      this.temperature = Math.max(r.tempSweetMax + 2, this.temperature - 14);
      this.thermalSpikeTimer = 0;
      this.statusMessage = 'BOILOVER! Overheating lost yield & grant bonus!';
      events.push({
        type: 'boilover',
        message: `Boilover! -${loss.toFixed(1)}g`,
        value: loss,
      });
    }

    // Reaction rate & yield conversion
    if (this.reactionProgress < 1) {
      // Base rate completes in ~82% of batch duration when optimal, giving breathing room for drying
      const baseRate = 1 / (r.durationSec * 0.78);

      // Temperature efficiency
      let tempFactor = 1.0;
      if (this.temperature < r.tempSweetMin) {
        const deficit = (r.tempSweetMin - this.temperature) / 32;
        tempFactor = clamp(1 - deficit * 0.78, 0.18, 1.0);
      } else if (this.temperature > r.tempSweetMax) {
        // Hotter reacts slightly faster, but converts into side reactions!
        tempFactor = 1.08;
      }

      // Stir efficiency
      let stirFactor = 1.0;
      if (this.stirRate < r.stirSweetMin) {
        const deficit = (r.stirSweetMin - this.stirRate) / 260;
        stirFactor = clamp(1 - deficit * 0.65, 0.25, 1.0);
      } else if (this.stirRate > r.stirSweetMax) {
        stirFactor = 1.02;
      }

      const dProgress = Math.min(1 - this.reactionProgress, baseRate * tempFactor * stirFactor * clampedDt);
      this.reactionProgress += dProgress;
      const potentialGrams = dProgress * r.theoreticalGrams;

      // Side-reaction loss when temp > tempSweetMax
      let sideFraction = 0;
      if (this.temperature > r.tempSweetMax) {
        const excess = this.temperature - r.tempSweetMax;
        const condenserMitigation = 1 - this.upgrades.condenser * 0.22;
        sideFraction = clamp((excess / 28) * 0.65 * condenserMitigation, 0, 0.75);
        if (excess > 5 && this.sideEventCooldown <= 0) {
          this.sideEventCooldown = 2.4;
          events.push({
            type: 'side_reaction',
            message: 'Side reaction! Lower temperature',
          });
        }
      }

      const sideLost = potentialGrams * sideFraction;
      this.sideReactionLossG += sideLost;
      this.cleanProductG += potentialGrams - sideLost;
    }

    // Spill loss from excessive stir rate
    if (this.stirRate > r.stirSweetMax && this.cleanProductG > 0.5) {
      const excessStir = (this.stirRate - r.stirSweetMax) / (r.stirMax - r.stirSweetMax);
      const spillRateG = excessStir * (r.theoreticalGrams * 0.018) * clampedDt;
      const actualSpill = Math.min(this.cleanProductG, spillRateG);
      this.spillLossG += actualSpill;
      this.cleanProductG -= actualSpill;
      if (this.spillEventCooldown <= 0) {
        this.spillEventCooldown = 1.25;
        events.push({
          type: 'spill',
          message: 'Stir splash spill! Reduce RPM',
          value: actualSpill,
        });
      }
    }

    // Purification stage progression
    const filterSpeed = 1 / Math.max(1.8, 3.2 - this.upgrades.microFilter * 0.65);
    for (const stage of this.stages) {
      if (stage.active && !stage.completed) {
        stage.progress = Math.min(1, stage.progress + filterSpeed * clampedDt);
        if (stage.progress >= 1) {
          stage.completed = true;
          stage.active = false;
          const purityBoost = (stage.cleanBonus ? 20 : 12) + this.upgrades.microFilter * 2.5;
          this.purity = clamp(this.purity + purityBoost, 0, 100);
          this.statusMessage = stage.cleanBonus
            ? `${stage.name} COMPLETE — Purity surged to ${Math.round(this.purity)}%!`
            : `${stage.name} finished (rushed) — Purity ${Math.round(this.purity)}%.`;
          events.push({
            type: 'purity_surge',
            message: `${stage.name} LOCKED — PURITY ${Math.round(this.purity)}%`,
            value: this.purity,
          });
        }
      }
    }

    // Check batch completion (timer up OR 100% reacted + all 3 purification stages complete)
    const allPurified = this.stages.every((s) => s.completed);
    if (this.elapsedSec >= r.durationSec || (this.reactionProgress >= 0.999 && allPurified)) {
      this.finishBatch(events);
    }

    return events;
  }

  private finishBatch(events: SimEvent[]): void {
    if (this.finished) return;
    this.finished = true;
    const snap = this.getSnapshot();
    const earned = snap.percentYield >= 90 && !this.overheated;
    this.grantEarned = earned ? this.recipe.grantReward : 0;
    this.statusMessage = earned
      ? `GRANT AWARDED! ${snap.percentYield.toFixed(1)}% Yield (+$${this.grantEarned})`
      : this.overheated
      ? `Batch complete (${snap.percentYield.toFixed(1)}%), but overheat voided grant.`
      : `Batch complete: ${snap.percentYield.toFixed(1)}% Yield (Need >90% for Grant).`;

    events.push({
      type: 'batch_complete',
      message: this.statusMessage,
      value: this.grantEarned,
    });
  }

  public getSnapshot(): SimSnapshot {
    const r = this.recipe;
    // Filtration penalty: incomplete purity holds back up to 16% of clean product as unrecovered residue
    const purityFactor = clamp(0.84 + (this.purity / 100) * 0.16, 0.84, 1.0);
    const actualGrams = Math.max(0, this.cleanProductG * purityFactor);
    const filtrationLossG = Math.max(0, this.cleanProductG - actualGrams);
    const percentYield = clamp((actualGrams / r.theoreticalGrams) * 100, 0, 100);

    return {
      recipeId: r.id,
      elapsedSec: this.elapsedSec,
      remainingSec: Math.max(0, r.durationSec - this.elapsedSec),
      reactionProgress: this.reactionProgress,
      temperature: this.temperature,
      targetTemp: this.targetTemp,
      stirRate: this.stirRate,
      pressure: this.pressure,
      purity: this.purity,
      theoreticalGrams: r.theoreticalGrams,
      actualGrams,
      percentYield,
      sideReactionLossG: this.sideReactionLossG,
      spillLossG: this.spillLossG,
      filtrationLossG,
      boiloverLossG: this.boiloverLossG,
      tempInDanger: this.temperature >= r.tempDanger,
      pressureInDanger: this.pressure >= r.pressureDanger,
      overheated: this.overheated,
      coolingCooldown: this.coolingCooldown,
      coolingActiveTimer: this.coolingActiveTimer,
      autoValvePulse: this.autoValvePulse,
      thermalSpikeTimer: this.thermalSpikeTimer,
      purificationStages: this.stages.map((s) => ({ ...s })),
      finished: this.finished,
      grantEarned: this.grantEarned,
      statusMessage: this.statusMessage,
    };
  }
}
