import { GAS_PRESETS } from './chemistry';
import {
  DiveMission,
  DiveOutcome,
  DivePhase,
  GameScreen,
  GasKey,
  GasMix,
  SafetyAssessment,
} from './types';

export interface UIActions {
  onStartGame: () => void;
  onGasChange: (gas: GasKey, value: number) => void;
  onGasStep: (gas: GasKey, delta: number) => void;
  onPresetSelect: (mix: GasMix) => void;
  onToggleBoost: () => void;
  onPurge: () => void;
  onSendDiver: () => void;
  onNextOrRetry: () => void;
  onRestartRun: () => void;
  onContinueEndless: () => void;
  onToggleMute: () => void;
}

export class UIController {
  private actions: UIActions;

  private titleOverlay: HTMLElement;
  private hudRoot: HTMLElement;
  private modalOverlay: HTMLElement;

  // Top telemetry
  private elMissionTitle: HTMLElement;
  private elTargetDepth: HTMLElement;
  private elLives: HTMLElement;
  private elScore: HTMLElement;
  private elHighScore: HTMLElement;
  private btnMute: HTMLButtonElement;

  // Dalton readout
  private elEquation: HTMLElement;
  private elMixName: HTMLElement;
  private elMissionBrief: HTMLElement;

  // Gas controls
  private gasEls: Record<
    GasKey,
    {
      card: HTMLElement;
      pct: HTMLElement;
      frac: HTMLElement;
      pp: HTMLElement;
      barFill: HTMLElement;
      vBarFill: HTMLElement;
      safeRange: HTMLElement;
      badge: HTMLElement;
      slider: HTMLInputElement;
      btnMinus: HTMLButtonElement;
      btnPlus: HTMLButtonElement;
    }
  >;

  // Presets & valves
  private presetBtns: { btn: HTMLButtonElement; mix: GasMix }[] = [];
  private btnBoost: HTMLButtonElement;
  private btnPurge: HTMLButtonElement;
  private btnSend: HTMLButtonElement;
  private elSafetyBanner: HTMLElement;

  // Modal elements
  private modalTitle: HTMLElement;
  private modalSubtitle: HTMLElement;
  private modalBody: HTMLElement;
  private modalStars: HTMLElement;
  private modalPrimaryBtn: HTMLButtonElement;
  private modalSecondaryBtn: HTMLButtonElement;

  constructor(actions: UIActions) {
    this.actions = actions;

    this.titleOverlay = this.req('title-overlay');
    this.hudRoot = this.req('hud-root');
    this.modalOverlay = this.req('modal-overlay');

    this.elMissionTitle = this.req('hud-mission-title');
    this.elTargetDepth = this.req('hud-target-depth');
    this.elLives = this.req('hud-lives');
    this.elScore = this.req('hud-score');
    this.elHighScore = this.req('hud-highscore');
    this.btnMute = this.req('btn-mute') as HTMLButtonElement;

    this.elEquation = this.req('dalton-equation');
    this.elMixName = this.req('mix-classification');
    this.elMissionBrief = this.req('mission-brief');

    this.gasEls = {
      o2: this.bindGasCard('o2'),
      n2: this.bindGasCard('n2'),
      he: this.bindGasCard('he'),
    };

    const presetRow = this.req('preset-row');
    presetRow.innerHTML = '';
    for (const p of GAS_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.innerHTML = `<span class="preset-name">${p.label}</span><span class="preset-sub">${p.shortDesc}</span>`;
      btn.addEventListener('click', () => this.actions.onPresetSelect({ ...p.mix }));
      presetRow.appendChild(btn);
      this.presetBtns.push({ btn, mix: p.mix });
    }

    this.btnBoost = this.req('btn-boost') as HTMLButtonElement;
    this.btnPurge = this.req('btn-purge') as HTMLButtonElement;
    this.btnSend = this.req('btn-send') as HTMLButtonElement;
    this.elSafetyBanner = this.req('safety-banner');

    this.modalTitle = this.req('modal-title');
    this.modalSubtitle = this.req('modal-subtitle');
    this.modalBody = this.req('modal-body');
    this.modalStars = this.req('modal-stars');
    this.modalPrimaryBtn = this.req('modal-primary-btn') as HTMLButtonElement;
    this.modalSecondaryBtn = this.req('modal-secondary-btn') as HTMLButtonElement;

    this.req('btn-start').addEventListener('click', () => this.actions.onStartGame());
    this.btnBoost.addEventListener('click', () => this.actions.onToggleBoost());
    this.btnPurge.addEventListener('click', () => this.actions.onPurge());
    this.btnSend.addEventListener('click', () => this.actions.onSendDiver());
    this.btnMute.addEventListener('click', () => this.actions.onToggleMute());
    this.modalPrimaryBtn.addEventListener('click', () => this.actions.onNextOrRetry());
    this.modalSecondaryBtn.addEventListener('click', () => this.actions.onRestartRun());
  }

  private req(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }

  private bindGasCard(gas: GasKey) {
    const card = this.req(`card-${gas}`);
    const pct = this.req(`pct-${gas}`);
    const frac = this.req(`frac-${gas}`);
    const pp = this.req(`pp-${gas}`);
    const barFill = this.req(`bar-${gas}`);
    const vBarFill = this.req(`vbar-${gas}`);
    const safeRange = this.req(`range-${gas}`);
    const badge = this.req(`badge-${gas}`);
    const slider = this.req(`slider-${gas}`) as HTMLInputElement;
    const btnMinus = this.req(`minus-${gas}`) as HTMLButtonElement;
    const btnPlus = this.req(`plus-${gas}`) as HTMLButtonElement;

    slider.addEventListener('input', () => {
      this.actions.onGasChange(gas, Number(slider.value));
    });
    btnMinus.addEventListener('click', () => this.actions.onGasStep(gas, -1));
    btnPlus.addEventListener('click', () => this.actions.onGasStep(gas, 1));

    return { card, pct, frac, pp, barFill, vBarFill, safeRange, badge, slider, btnMinus, btnPlus };
  }

  public setStartReady(ready: boolean): void {
    const btn = this.req('btn-start') as HTMLButtonElement;
    btn.disabled = !ready;
  }

  public render(params: {
    screen: GameScreen;
    phase: DivePhase;
    mission: DiveMission;
    missionIndex: number;
    score: number;
    highScore: number;
    lives: number;
    mix: GasMix;
    hybridBoost: boolean;
    assessment: SafetyAssessment;
    muted: boolean;
    lastOutcome: DiveOutcome | null;
  }): void {
    const {
      screen,
      phase,
      mission,
      missionIndex,
      score,
      highScore,
      lives,
      mix,
      hybridBoost,
      assessment,
      muted,
      lastOutcome,
    } = params;

    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.hudRoot.classList.toggle('hidden', screen === 'title');

    // Top telemetry
    const totalStr = missionIndex < 6 ? `${missionIndex + 1}/6` : `#${missionIndex + 1}`;
    this.elMissionTitle.textContent = `MISSION ${totalStr} · ${mission.name.toUpperCase()}`;
    this.elTargetDepth.textContent = `${mission.depthM}m · ${(1 + mission.depthM / 10).toFixed(1)} atm`;
    this.elLives.innerHTML = Array.from({ length: 3 }, (_, i) =>
      `<span class="life-pip ${i < lives ? 'alive' : 'lost'}">●</span>`
    ).join('');
    this.elScore.textContent = `${score}`;
    this.elHighScore.textContent = `BEST ${highScore}`;
    this.btnMute.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
    this.btnMute.classList.toggle('muted', muted);

    // Dalton's Law live equation strip
    const p = assessment.pressures;
    const boostTag = hybridBoost ? ` + 0.35 BOOST` : '';
    this.elEquation.innerHTML =
      `P<sub>total</sub> = 1 + ${mission.depthM}/10${boostTag} = <strong>${p.pTotal.toFixed(2)} atm</strong> &nbsp;|&nbsp; ΣX = <strong>${((mix.o2 + mix.n2 + mix.he) / 100).toFixed(2)}</strong>`;
    this.elMixName.textContent = assessment.mixLabel.toUpperCase();
    this.elMissionBrief.textContent = mission.brief;

    // Update O2, N2, He cylinder cards
    const controlsLocked = phase !== 'blending' || screen !== 'playing';
    const isPurging = phase === 'purging';
    this.updateGasCard('o2', mix.o2, p.pO2, assessment.maxSafePo2, assessment.o2Status, controlsLocked, 2.0, isPurging, hybridBoost);
    this.updateGasCard('n2', mix.n2, p.pN2, assessment.maxSafePn2, assessment.n2Status, controlsLocked, 5.5, isPurging, false);
    this.updateGasCard('he', mix.he, p.pHe, 99, 'safe', controlsLocked, 10.0, isPurging, false);

    // Presets highlight
    for (const item of this.presetBtns) {
      const active =
        item.mix.o2 === mix.o2 && item.mix.n2 === mix.n2 && item.mix.he === mix.he;
      item.btn.classList.toggle('active', active);
      item.btn.disabled = controlsLocked;
    }

    // Hybrid Boost & Emergency Purge buttons
    this.btnBoost.disabled = controlsLocked;
    this.btnBoost.classList.toggle('armed', hybridBoost);
    this.btnBoost.innerHTML = hybridBoost
      ? `<span class="valve-title">HYBRID BOOST: ARMED</span><span class="valve-sub">1.8× SPD · +50% · O₂≤1.2</span>`
      : `<span class="valve-title">HYBRID BOOST: OFF</span><span class="valve-sub">RISK +0.35 atm · BONUS PTS</span>`;

    this.btnPurge.disabled = controlsLocked;

    // Safety status banner
    if (phase === 'purging') {
      this.elSafetyBanner.className = 'safety-banner purging';
      this.elSafetyBanner.textContent = 'VENTING MANIFOLD... RESETTING TO CLEAN AIR (-50 PTS)';
    } else if (assessment.isSafe) {
      this.elSafetyBanner.className = 'safety-banner safe';
      this.elSafetyBanner.textContent = hybridBoost
        ? `BOOSTED MIX SAFE FOR ${mission.depthM}m — READY FOR FAST DESCENT`
        : `MIX SAFE FOR ${mission.depthM}m (${assessment.mixLabel.toUpperCase()}) — READY TO DESCEND`;
    } else {
      this.elSafetyBanner.className = 'safety-banner danger';
      this.elSafetyBanner.textContent = `UNSAFE: ${assessment.warnings.join(' · ')}`;
    }

    // Send Diver CTA
    this.btnSend.disabled = controlsLocked;
    this.btnSend.classList.toggle('danger-cta', !assessment.isSafe && phase === 'blending');
    if (phase === 'descending') {
      this.btnSend.textContent = 'DESCENDING...';
    } else if (phase === 'rescuing') {
      this.btnSend.textContent = 'RESCUING BEACON...';
    } else if (phase === 'ascending') {
      this.btnSend.textContent = 'ASCENDING...';
    } else if (phase === 'aborting') {
      this.btnSend.textContent = 'EMERGENCY ABORT!';
    } else if (phase === 'purging') {
      this.btnSend.textContent = 'PURGING...';
    } else {
      this.btnSend.textContent = assessment.isSafe ? 'SEND DIVER' : 'SEND DIVER (UNSAFE!)';
    }

    // Modal handling (Mission Result, Game Over, Victory)
    if (screen === 'gameover') {
      this.modalOverlay.classList.remove('hidden');
      this.modalOverlay.className = 'modal-overlay fail';
      this.modalTitle.textContent = 'RESCUE MISSION FAILED';
      this.modalSubtitle.textContent = `Final Score: ${score} pts · High Score: ${highScore} pts`;
      this.modalStars.textContent = '';
      this.modalBody.textContent = lastOutcome
        ? `${lastOutcome.diagnosis} All 3 dive attempts were exhausted. Adjust mole fractions so P_O2 stays 0.21–1.40 atm and P_N2 ≤ 3.20 atm.`
        : 'All 3 dive attempts were exhausted.';
      this.modalPrimaryBtn.textContent = 'PLAY AGAIN';
      this.modalPrimaryBtn.onclick = () => this.actions.onRestartRun();
      this.modalSecondaryBtn.classList.add('hidden');
    } else if (screen === 'victory') {
      this.modalOverlay.classList.remove('hidden');
      this.modalOverlay.className = 'modal-overlay success';
      this.modalTitle.textContent = 'ALL 6 RESCUES COMPLETE!';
      this.modalSubtitle.textContent = `Master Gas Blender · Score: ${score} pts`;
      this.modalStars.textContent = '★ ★ ★';
      this.modalBody.textContent =
        'You mastered Dalton’s Law across every ocean depth band from 15m to 100m. Continue into Endless Deep Rescue or start a fresh run!';
      this.modalPrimaryBtn.textContent = 'ENDLESS DEEP RESCUE';
      this.modalPrimaryBtn.onclick = () => this.actions.onContinueEndless();
      this.modalSecondaryBtn.textContent = 'PLAY AGAIN';
      this.modalSecondaryBtn.classList.remove('hidden');
      this.modalSecondaryBtn.onclick = () => this.actions.onRestartRun();
    } else if (phase === 'result' && lastOutcome) {
      this.modalOverlay.classList.remove('hidden');
      this.modalOverlay.className = `modal-overlay ${lastOutcome.success ? 'success' : 'fail'}`;
      if (lastOutcome.success) {
        this.modalTitle.textContent = `RESCUE COMPLETE · ${lastOutcome.mission.depthM}m`;
        this.modalSubtitle.textContent = `+${lastOutcome.pointsEarned} PTS${lastOutcome.hybridBoost ? ' (HYBRID BOOST BONUS!)' : ''}`;
        this.modalStars.textContent = '★'.repeat(lastOutcome.stars) + '☆'.repeat(3 - lastOutcome.stars);
        const lp = lastOutcome.assessment.pressures;
        this.modalBody.textContent =
          `${lastOutcome.assessment.mixLabel} verified at ${lp.pTotal.toFixed(2)} atm: ` +
          `P_O2 = ${lp.pO2.toFixed(2)} atm, P_N2 = ${lp.pN2.toFixed(2)} atm, P_He = ${lp.pHe.toFixed(2)} atm.`;
        this.modalPrimaryBtn.textContent = 'NEXT MISSION';
      } else {
        this.modalTitle.textContent = `DIVE ABORTED AT ${lastOutcome.abortDepthM ?? lastOutcome.mission.depthM}m`;
        this.modalSubtitle.textContent = `1 Attempt Lost · ${lives} Remaining`;
        this.modalStars.textContent = '⚠ UNSAFE GAS MIX';
        this.modalBody.textContent = lastOutcome.diagnosis;
        this.modalPrimaryBtn.textContent = 'RE-BLEND TANK';
      }
      this.modalPrimaryBtn.onclick = () => this.actions.onNextOrRetry();
      this.modalSecondaryBtn.classList.add('hidden');
    } else {
      this.modalOverlay.classList.add('hidden');
    }
  }

  private updateGasCard(
    gas: GasKey,
    pctVal: number,
    ppVal: number,
    maxSafe: number,
    status: string,
    locked: boolean,
    barScaleMax: number,
    purging: boolean,
    boosted: boolean
  ): void {
    const el = this.gasEls[gas];
    const isDanger = status !== 'safe';
    el.card.classList.toggle('danger', isDanger);
    el.card.classList.toggle('purging', purging);
    el.card.classList.toggle('boosted', boosted);
    el.pct.textContent = `${pctVal}%`;
    el.frac.textContent = `X = ${(pctVal / 100).toFixed(2)}`;
    el.pp.textContent = `${ppVal.toFixed(2)} atm`;

    const fillPct = Math.min(100, Math.max(0, (ppVal / barScaleMax) * 100));
    el.barFill.style.width = `${fillPct.toFixed(1)}%`;
    el.vBarFill.style.height = `${Math.max(4, pctVal)}%`;

    if (gas === 'o2') {
      el.safeRange.textContent = `SAFE 0.21–${maxSafe.toFixed(2)}`;
      el.badge.textContent =
        status === 'hypoxia'
          ? 'HYPOXIA!'
          : status === 'toxicity'
            ? 'O2 TOXIC!'
            : 'SAFE';
    } else if (gas === 'n2') {
      el.safeRange.textContent = `SAFE ≤ ${maxSafe.toFixed(2)}`;
      el.badge.textContent = status === 'narcosis' ? 'NARCOSIS!' : 'SAFE';
    } else {
      el.safeRange.textContent = 'INERT DILUENT';
      el.badge.textContent = 'INERT';
    }

    el.badge.className = `status-pill ${isDanger ? 'danger' : 'safe'}`;
    el.slider.value = String(pctVal);
    el.slider.disabled = locked;
    el.btnMinus.disabled = locked || pctVal <= 0;
    el.btnPlus.disabled = locked || pctVal >= 100;
  }
}
