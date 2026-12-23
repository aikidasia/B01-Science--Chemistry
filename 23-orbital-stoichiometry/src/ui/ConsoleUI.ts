import { MISSIONS } from '../missions';
import {
  EfficiencyGrade,
  GamePhase,
  MissionConfig,
  MissionRecord,
  StoichiometryEval,
} from '../types';

export interface ConsoleCallbacks {
  onStartMission: (missionIndex: number) => void;
  onSelectMission: (missionIndex: number) => void;
  onOpenMissionSelect: () => void;
  onFuelChange: (fuelKg: number, oxKg: number) => void;
  onLaunch: () => void;
  onReserveBurnHold: (holding: boolean) => void;
  onRcsInput: (dir: 'up' | 'down' | 'left' | 'right' | 'brake', active: boolean) => void;
  onRetry: () => void;
  onNextMission: () => void;
  onToggleMute: () => boolean;
  onUserGesture: () => void;
}

export interface ResultSummary {
  success: boolean;
  title: string;
  subtitle: string;
  grade: EfficiencyGrade;
  totalScore: number;
  evalData: StoichiometryEval;
  usedReserveBurn: boolean;
  dockSpeedMs: number;
  hasNextMission: boolean;
}

export class ConsoleUI {
  private callbacks: ConsoleCallbacks;
  private selectedMissionIdx = 0;
  private currentMission: MissionConfig = MISSIONS[0];
  private fuelKg = 0;
  private oxKg = 0;
  private wasBalanced = false;
  private formulaOpen = false;

  // DOM references
  private titleOverlay = document.getElementById('title-overlay')!;
  private titleMissionList = document.getElementById('title-mission-list')!;
  private btnStartGame = document.getElementById('btn-start-game') as HTMLButtonElement;

  private topBar = document.getElementById('top-bar')!;
  private hudMissionLabel = document.getElementById('hud-mission-label')!;
  private btnMissions = document.getElementById('btn-missions') as HTMLButtonElement;
  private btnFormula = document.getElementById('btn-formula') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private fuelingLayout = document.getElementById('fueling-layout')!;
  private eqTargetOrbit = document.getElementById('eq-target-orbit')!;
  private eqFormula = document.getElementById('eq-formula')!;
  private eqMolarMasses = document.getElementById('eq-molar-masses')!;
  private eqReqBurn = document.getElementById('eq-req-burn')!;
  private formulaDrawer = document.getElementById('formula-drawer')!;
  private formulaSteps = document.getElementById('formula-steps')!;

  private ringFuel = document.getElementById('ring-fuel') as unknown as SVGCircleElement;
  private ringOx = document.getElementById('ring-ox') as unknown as SVGCircleElement;
  private ringStatus = document.getElementById('ring-status')!;
  private ringRatioNum = document.getElementById('ring-ratio-num')!;
  private statBurned = document.getElementById('stat-burned')!;
  private statExcess = document.getElementById('stat-excess')!;
  private statLimiting = document.getElementById('stat-limiting')!;
  private statApoapsis = document.getElementById('stat-apoapsis')!;

  private fuelTankLabel = document.getElementById('fuel-tank-label')!;
  private fuelTankKg = document.getElementById('fuel-tank-kg')!;
  private fuelSlider = document.getElementById('fuel-slider') as HTMLInputElement;
  private fuelMinusBig = document.getElementById('fuel-minus-big') as HTMLButtonElement;
  private fuelMinus = document.getElementById('fuel-minus') as HTMLButtonElement;
  private fuelPlus = document.getElementById('fuel-plus') as HTMLButtonElement;
  private fuelPlusBig = document.getElementById('fuel-plus-big') as HTMLButtonElement;

  private oxTankLabel = document.getElementById('ox-tank-label')!;
  private oxTankKg = document.getElementById('ox-tank-kg')!;
  private oxSlider = document.getElementById('ox-slider') as HTMLInputElement;
  private oxMinusBig = document.getElementById('ox-minus-big') as HTMLButtonElement;
  private oxMinus = document.getElementById('ox-minus') as HTMLButtonElement;
  private oxPlus = document.getElementById('ox-plus') as HTMLButtonElement;
  private oxPlusBig = document.getElementById('ox-plus-big') as HTMLButtonElement;

  private btnLaunch = document.getElementById('btn-launch') as HTMLButtonElement;

  private flightHud = document.getElementById('flight-hud')!;
  private fm1Label = document.getElementById('fm-1-label')!;
  private fm1Val = document.getElementById('fm-1-val')!;
  private fm2Label = document.getElementById('fm-2-label')!;
  private fm2Val = document.getElementById('fm-2-val')!;
  private fm3Label = document.getElementById('fm-3-label')!;
  private fm3Val = document.getElementById('fm-3-val')!;
  private fm4Label = document.getElementById('fm-4-label')!;
  private fmFuelFill = document.getElementById('fm-fuel-fill')!;

  private countdownBanner = document.getElementById('countdown-banner')!;
  private countdownNum = document.getElementById('countdown-num')!;
  private countdownSub = document.getElementById('countdown-sub')!;

  private bouncePanel = document.getElementById('bounce-panel')!;
  private bounceDesc = document.getElementById('bounce-desc')!;
  private reserveBarFill = document.getElementById('reserve-bar-fill')!;
  private btnReserveBurn = document.getElementById('btn-reserve-burn') as HTMLButtonElement;

  private dockingControls = document.getElementById('docking-controls')!;
  private dockPromptText = document.getElementById('dock-prompt-text')!;

  private resultOverlay = document.getElementById('result-overlay')!;
  private resultCard = document.getElementById('result-card')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultGrade = document.getElementById('result-grade')!;
  private resultSubtitle = document.getElementById('result-subtitle')!;
  private resultBreakdown = document.getElementById('result-breakdown')!;
  private btnRetry = document.getElementById('btn-retry-mission') as HTMLButtonElement;
  private btnNext = document.getElementById('btn-next-mission') as HTMLButtonElement;

  constructor(callbacks: ConsoleCallbacks) {
    this.callbacks = callbacks;
    this.bindEvents();
    this.updateDeviceAwarePrompts();
  }

  private updateDeviceAwarePrompts(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.btnReserveBurn.textContent = 'HOLD TO BURN RESERVE';
      this.dockPromptText.innerHTML =
        'Use <strong>RCS Pad</strong> to align nose with station collar. Match speed (&lt; 35 m/s) to lock clamps.';
    }
  }

  private bindEvents(): void {
    const unlock = () => this.callbacks.onUserGesture();

    this.btnStartGame.addEventListener('click', () => {
      unlock();
      this.callbacks.onStartMission(this.selectedMissionIdx);
    });

    this.btnMissions.addEventListener('click', () => {
      unlock();
      this.callbacks.onOpenMissionSelect();
    });

    this.btnFormula.addEventListener('click', () => {
      unlock();
      this.formulaOpen = !this.formulaOpen;
      this.formulaDrawer.classList.toggle('hidden', !this.formulaOpen);
      this.btnFormula.classList.toggle('active', this.formulaOpen);
    });

    this.btnMute.addEventListener('click', () => {
      unlock();
      const muted = this.callbacks.onToggleMute();
      this.setMuteLabel(muted);
    });

    // Sliders
    this.fuelSlider.addEventListener('input', () => {
      unlock();
      this.fuelKg = Number(this.fuelSlider.value);
      this.callbacks.onFuelChange(this.fuelKg, this.oxKg);
    });

    this.oxSlider.addEventListener('input', () => {
      unlock();
      this.oxKg = Number(this.oxSlider.value);
      this.callbacks.onFuelChange(this.fuelKg, this.oxKg);
    });

    // Step buttons
    const adjustFuel = (delta: number) => {
      unlock();
      this.fuelKg = Math.max(
        0,
        Math.min(this.currentMission.maxFuelKg, this.fuelKg + delta)
      );
      this.fuelSlider.value = String(this.fuelKg);
      this.callbacks.onFuelChange(this.fuelKg, this.oxKg);
    };

    const adjustOx = (delta: number) => {
      unlock();
      this.oxKg = Math.max(
        0,
        Math.min(this.currentMission.maxOxKg, this.oxKg + delta)
      );
      this.oxSlider.value = String(this.oxKg);
      this.callbacks.onFuelChange(this.fuelKg, this.oxKg);
    };

    this.fuelMinusBig.addEventListener('click', () =>
      adjustFuel(-this.currentMission.fuelBigStep)
    );
    this.fuelMinus.addEventListener('click', () =>
      adjustFuel(-this.currentMission.fuelStep)
    );
    this.fuelPlus.addEventListener('click', () =>
      adjustFuel(this.currentMission.fuelStep)
    );
    this.fuelPlusBig.addEventListener('click', () =>
      adjustFuel(this.currentMission.fuelBigStep)
    );

    this.oxMinusBig.addEventListener('click', () =>
      adjustOx(-this.currentMission.oxBigStep)
    );
    this.oxMinus.addEventListener('click', () =>
      adjustOx(-this.currentMission.oxStep)
    );
    this.oxPlus.addEventListener('click', () =>
      adjustOx(this.currentMission.oxStep)
    );
    this.oxPlusBig.addEventListener('click', () =>
      adjustOx(this.currentMission.oxBigStep)
    );

    this.btnLaunch.addEventListener('click', () => {
      unlock();
      this.callbacks.onLaunch();
    });

    // Reserve burn hold button
    const startReserve = (e: Event) => {
      e.preventDefault();
      unlock();
      this.callbacks.onReserveBurnHold(true);
    };
    const endReserve = () => {
      this.callbacks.onReserveBurnHold(false);
    };
    this.btnReserveBurn.addEventListener('pointerdown', startReserve);
    this.btnReserveBurn.addEventListener('pointerup', endReserve);
    this.btnReserveBurn.addEventListener('pointerleave', endReserve);
    this.btnReserveBurn.addEventListener('pointercancel', endReserve);

    // RCS Pad buttons
    const rcsButtons = this.dockingControls.querySelectorAll<HTMLButtonElement>('.rcs-btn');
    rcsButtons.forEach((btn) => {
      const dir = btn.dataset.dir as 'up' | 'down' | 'left' | 'right' | 'brake';
      const down = (e: Event) => {
        e.preventDefault();
        unlock();
        btn.classList.add('pressed');
        this.callbacks.onRcsInput(dir, true);
      };
      const up = () => {
        btn.classList.remove('pressed');
        this.callbacks.onRcsInput(dir, false);
      };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointerleave', up);
      btn.addEventListener('pointercancel', up);
    });

    this.btnRetry.addEventListener('click', () => {
      unlock();
      this.callbacks.onRetry();
    });
    this.btnNext.addEventListener('click', () => {
      unlock();
      this.callbacks.onNextMission();
    });
  }

  public setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
  }

  public renderMissionChips(
    selectedIndex: number,
    records: Record<number, MissionRecord>
  ): void {
    this.selectedMissionIdx = selectedIndex;
    this.titleMissionList.innerHTML = '';
    MISSIONS.forEach((m, idx) => {
      const rec = records[m.id];
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `mission-chip${idx === selectedIndex ? ' selected' : ''}`;
      chip.innerHTML = `
        <div class="m-num">${m.codeName}</div>
        <div class="m-name">${m.shortTitle}</div>
        <div class="m-grade">${rec?.completed ? `BEST: ${rec.bestGrade}` : `${m.targetAltitudeKm} KM`}</div>
      `;
      chip.addEventListener('click', () => {
        this.callbacks.onUserGesture();
        this.selectedMissionIdx = idx;
        this.callbacks.onSelectMission(idx);
        this.renderMissionChips(idx, records);
      });
      this.titleMissionList.appendChild(chip);
    });
  }

  public configureMission(mission: MissionConfig, fuelKg: number, oxKg: number): void {
    this.currentMission = mission;
    this.fuelKg = fuelKg;
    this.oxKg = oxKg;
    this.wasBalanced = false;

    this.hudMissionLabel.textContent = `${mission.codeName}: ${mission.title}`;
    this.eqTargetOrbit.textContent = `TARGET ORBIT: ${mission.targetAltitudeKm} KM`;
    this.eqFormula.textContent = mission.equationDisplay;
    this.eqMolarMasses.innerHTML = `Molar Mass: <strong>${mission.fuelFormula} = ${mission.fuelMolarMass} g/mol</strong> · <strong class="amber-val">${mission.oxFormula} = ${mission.oxMolarMass} g/mol</strong>`;
    this.eqReqBurn.textContent = `${mission.targetBurnKg.toLocaleString()} kg`;

    // Build Formula Reference steps
    const fuelMassPart = mission.fuelCoeff * mission.fuelMolarMass;
    const oxMassPart = mission.oxCoeff * mission.oxMolarMass;
    const ratioStr = (oxMassPart / fuelMassPart).toFixed(
      Number.isInteger(oxMassPart / fuelMassPart) ? 0 : 3
    );
    this.formulaSteps.innerHTML = `
      <li><strong>Mole Ratio:</strong> ${mission.fuelCoeff} mol ${mission.fuelFormula} : ${mission.oxCoeff} mol ${mission.oxFormula}</li>
      <li><strong>Mass Ratio:</strong> (${mission.fuelCoeff} × ${mission.fuelMolarMass} g) : (${mission.oxCoeff} × ${mission.oxMolarMass} g) = <strong>${fuelMassPart} : ${oxMassPart}</strong> (1 : ${ratioStr})</li>
      <li><strong>Split Total Burn:</strong> Divide ${mission.targetBurnKg} kg into (${fuelMassPart} + ${oxMassPart} = ${fuelMassPart + oxMassPart}) equal mass parts.</li>
      <li><strong>Zero Dead-Weight:</strong> Any leftover unburned reactant adds dead mass and lowers apoapsis!</li>
    `;

    this.fuelTankLabel.textContent = `${mission.fuelName} (${mission.fuelFormula})`;
    this.oxTankLabel.textContent = `${mission.oxName} (${mission.oxFormula})`;

    this.fuelSlider.max = String(mission.maxFuelKg);
    this.fuelSlider.step = String(mission.fuelStep);
    this.fuelSlider.value = String(fuelKg);

    this.oxSlider.max = String(mission.maxOxKg);
    this.oxSlider.step = String(mission.oxStep);
    this.oxSlider.value = String(oxKg);

    this.fuelMinusBig.textContent = `-${mission.fuelBigStep}`;
    this.fuelMinus.textContent = `-${mission.fuelStep}`;
    this.fuelPlus.textContent = `+${mission.fuelStep}`;
    this.fuelPlusBig.textContent = `+${mission.fuelBigStep}`;

    this.oxMinusBig.textContent = `-${mission.oxBigStep}`;
    this.oxMinus.textContent = `-${mission.oxStep}`;
    this.oxPlus.textContent = `+${mission.oxStep}`;
    this.oxPlusBig.textContent = `+${mission.oxBigStep}`;
  }

  public updateStoichiometryDisplay(
    evalData: StoichiometryEval,
    onBalancedJustLocked?: () => void
  ): void {
    this.fuelKg = evalData.fuelKg;
    this.oxKg = evalData.oxKg;
    this.fuelSlider.value = String(evalData.fuelKg);
    this.oxSlider.value = String(evalData.oxKg);

    this.fuelTankKg.textContent = `${Math.round(evalData.fuelKg)} kg`;
    this.oxTankKg.textContent = `${Math.round(evalData.oxKg)} kg`;

    // Update SVG dual-color ratio rings
    const outerCirc = 314.16;
    const innerCirc = 238.76;
    const fuelFrac = Math.min(1, evalData.fuelKg / this.currentMission.maxFuelKg);
    const oxFrac = Math.min(1, evalData.oxKg / this.currentMission.maxOxKg);

    this.ringFuel.style.strokeDashoffset = String(outerCirc * (1 - Math.max(0.03, fuelFrac)));
    this.ringOx.style.strokeDashoffset = String(innerCirc * (1 - Math.max(0.03, oxFrac)));

    if (evalData.isBalanced) {
      this.ringFuel.setAttribute('stroke', '#44ff88');
      this.ringOx.setAttribute('stroke', '#44ff88');
      this.ringStatus.textContent = 'LOCKED';
      this.ringStatus.classList.add('balanced');
      if (!this.wasBalanced) {
        this.wasBalanced = true;
        onBalancedJustLocked?.();
      }
    } else {
      this.wasBalanced = false;
      this.ringFuel.setAttribute('stroke', '#38e8ff');
      this.ringOx.setAttribute('stroke', '#ffaa2b');
      this.ringStatus.textContent =
        evalData.fuelKg === 0 && evalData.oxKg === 0 ? 'EMPTY' : 'OFF RATIO';
      this.ringStatus.classList.remove('balanced');
    }

    if (evalData.fuelKg > 0 && evalData.oxKg > 0) {
      this.ringRatioNum.textContent = `1 : ${evalData.actualOxPerFuel.toFixed(2)}`;
    } else {
      this.ringRatioNum.textContent = `TARGET 1:${evalData.idealOxPerFuel.toFixed(
        Number.isInteger(evalData.idealOxPerFuel) ? 0 : 2
      )}`;
    }

    this.statBurned.textContent = `${Math.round(evalData.totalBurnedKg)} / ${this.currentMission.targetBurnKg} kg`;
    this.statBurned.className =
      evalData.totalBurnedKg >= this.currentMission.targetBurnKg * 0.96
        ? 'stat-val good'
        : 'stat-val warn';

    this.statExcess.textContent = `${Math.round(evalData.excessTotalKg)} kg`;
    this.statExcess.className =
      evalData.excessTotalKg <= 15
        ? 'stat-val good'
        : evalData.excessTotalKg <= 160
        ? 'stat-val warn'
        : 'stat-val bad';

    if (evalData.limitingReactant === 'balanced') {
      this.statLimiting.textContent = 'BALANCED';
      this.statLimiting.className = 'stat-val good';
    } else if (evalData.limitingReactant === 'fuel') {
      this.statLimiting.textContent = `${this.currentMission.fuelFormula} LIMITS`;
      this.statLimiting.className = 'stat-val warn';
    } else if (evalData.limitingReactant === 'oxidizer') {
      this.statLimiting.textContent = `${this.currentMission.oxFormula} LIMITS`;
      this.statLimiting.className = 'stat-val warn';
    } else {
      this.statLimiting.textContent = 'NONE';
      this.statLimiting.className = 'stat-val';
    }

    this.statApoapsis.textContent = `${evalData.predictedApoapsisKm} / ${this.currentMission.targetAltitudeKm} km`;
    this.statApoapsis.className =
      evalData.predictedApoapsisKm >= this.currentMission.targetAltitudeKm
        ? 'stat-val good'
        : evalData.predictedApoapsisKm >= this.currentMission.targetAltitudeKm * 0.65
        ? 'stat-val warn'
        : 'stat-val bad';

    const ready =
      evalData.isBalanced &&
      evalData.predictedApoapsisKm >= this.currentMission.targetAltitudeKm;
    this.btnLaunch.classList.toggle('ready', ready);
    this.btnLaunch.textContent = ready
      ? 'IGNITION / LAUNCH (OPTIMAL)'
      : 'IGNITION / LAUNCH';
  }

  public setPhase(phase: GamePhase): void {
    this.titleOverlay.classList.toggle('hidden', phase !== 'title');
    this.topBar.classList.toggle('hidden', phase === 'title');
    this.fuelingLayout.classList.toggle('hidden', phase !== 'fueling');
    this.btnFormula.classList.toggle('hidden', phase !== 'fueling');
    this.flightHud.classList.toggle(
      'hidden',
      !(phase === 'countdown' || phase === 'ascent' || phase === 'bounce' || phase === 'docking')
    );
    this.countdownBanner.classList.toggle('hidden', phase !== 'countdown');
    this.bouncePanel.classList.toggle('hidden', phase !== 'bounce');
    this.dockingControls.classList.toggle('hidden', phase !== 'docking');
    this.resultOverlay.classList.toggle('hidden', phase !== 'result');

    if (phase === 'docking') {
      this.fm1Label.textContent = 'DISTANCE';
      this.fm2Label.textContent = 'REL SPEED';
      this.fm3Label.textContent = 'Y-ALIGN';
      this.fm4Label.textContent = 'RCS FUEL';
    } else {
      this.fm1Label.textContent = 'ALTITUDE';
      this.fm2Label.textContent = 'VELOCITY';
      this.fm3Label.textContent = 'APOAPSIS';
      this.fm4Label.textContent = 'PROPELLANT';
    }
  }

  public updateCountdown(label: string, subtitle: string): void {
    this.countdownNum.textContent = label;
    this.countdownSub.textContent = subtitle;
  }

  public updateAscentHud(
    altitudeKm: number,
    velocityMs: number,
    apoapsisKm: number,
    targetKm: number,
    propellantPct: number
  ): void {
    this.fm1Val.textContent = `${altitudeKm.toFixed(1)} km`;
    this.fm2Val.textContent = `${Math.round(velocityMs)} m/s`;
    this.fm3Val.textContent = `${Math.round(apoapsisKm)} / ${targetKm} km`;
    this.fm3Val.style.color = apoapsisKm >= targetKm ? '#44ff88' : '#ffaa2b';
    this.fmFuelFill.style.width = `${Math.max(0, Math.min(100, propellantPct * 100))}%`;
  }

  public updateBounceHud(reservePct: number, apoapsisKm: number, targetKm: number): void {
    this.reserveBarFill.style.width = `${Math.max(0, Math.min(100, reservePct * 100))}%`;
    const gap = Math.max(0, Math.round(targetKm - apoapsisKm));
    this.bounceDesc.textContent =
      gap > 0
        ? `Short by ${gap} km! Hold SPACE or button to burn reserve boosters!`
        : 'Target orbit achieved! Stabilizing trajectory...';
  }

  public updateDockingHud(
    distanceM: number,
    speedMs: number,
    alignM: number,
    rcsPct: number
  ): void {
    this.fm1Val.textContent = `${Math.round(distanceM)} m`;
    this.fm2Val.textContent = `${Math.round(speedMs)} m/s`;
    this.fm2Val.style.color = speedMs <= 35 ? '#44ff88' : '#ffaa2b';
    this.fm3Val.textContent = `${alignM >= 0 ? '+' : ''}${Math.round(alignM)} m`;
    this.fm3Val.style.color = Math.abs(alignM) <= 14 ? '#44ff88' : '#38e8ff';
    this.fmFuelFill.style.width = `${Math.max(0, Math.min(100, rcsPct * 100))}%`;
  }

  public showResult(summary: ResultSummary): void {
    this.resultCard.classList.toggle('abort', !summary.success);
    this.resultTitle.textContent = summary.title;
    this.resultGrade.textContent = summary.success ? summary.grade : 'ABORT';
    this.resultSubtitle.textContent = summary.subtitle;

    const e = summary.evalData;
    const rows: [string, string][] = [
      ['Effective Burned Propellant', `${Math.round(e.totalBurnedKg)} / ${this.currentMission.targetBurnKg} kg`],
      ['Excess Unburned Dead-Weight', `${Math.round(e.excessTotalKg)} kg`],
      ['Stoichiometric Ratio Error', `${e.ratioErrorPct.toFixed(1)}%`],
      ['Reserve Bounce Burn', summary.usedReserveBurn ? 'YES (-10 pts)' : 'NOT NEEDED'],
    ];
    if (summary.success) {
      rows.push(['Docking Contact Speed', `${Math.round(summary.dockSpeedMs)} m/s`]);
      rows.push(['Mission Efficiency Score', `${summary.totalScore} / 100`]);
    } else {
      rows.push([
        'Predicted vs Target Orbit',
        `${e.predictedApoapsisKm} / ${this.currentMission.targetAltitudeKm} km`,
      ]);
    }

    this.resultBreakdown.innerHTML = rows
      .map(
        ([k, v]) =>
          `<div class="rb-row"><span class="rb-k">${k}</span><span class="rb-v">${v}</span></div>`
      )
      .join('');

    this.btnNext.classList.toggle('hidden', !summary.success || !summary.hasNextMission);
    this.btnRetry.textContent = summary.success ? 'REPLAY MISSION' : 'RETURN TO CONSOLE';
  }
}
