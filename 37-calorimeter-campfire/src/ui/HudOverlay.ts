import {
  CHALLENGES,
  MATERIALS,
  WATER_SPECIFIC_HEAT,
  computeRequiredBlockTemp,
} from '../physics/calorimetry';
import { LiveTelemetry, MaterialId } from '../types';

export interface HudCallbacks {
  onStartGame: () => void;
  onSelectMetal: (metal: MaterialId) => void;
  onResetWater: () => void;
  onToggleMute: () => boolean;
  onRetryLevel: () => void;
  onNextLevel: () => void;
}

export class HudOverlay {
  private callbacks: HudCallbacks;
  private titleOverlay: HTMLElement;
  private resultOverlay: HTMLElement;
  private missionTitle: HTMLElement;
  private missionSub: HTMLElement;
  private hudStars: HTMLElement;
  private hudScore: HTMLElement;
  private notebookPanel: HTMLElement;
  private btnMute: HTMLButtonElement;
  private btnToggleNotebook: HTMLButtonElement;
  private btnHint: HTMLButtonElement;
  private btnResetWater: HTMLButtonElement;
  private eqCanvas: HTMLCanvasElement;
  private eqCtx: CanvasRenderingContext2D | null;
  private graphEqLabel: HTMLElement;
  private roBlock: HTMLElement;
  private roWater: HTMLElement;
  private roTemps: HTMLElement;
  private roHeat: HTMLElement;
  private deduceLine1: HTMLElement;
  private deduceLine2: HTMLElement;
  private identifyBtnsWrap: HTMLElement;
  private metalBtns: HTMLButtonElement[];
  private hintToast: HTMLElement;
  private resultTitle: HTMLElement;
  private resultStars: HTMLElement;
  private resultBreakdown: HTMLElement;
  private btnNextLevel: HTMLButtonElement;

  private showFormulaHint = false;
  private lastChallengeId = -1;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.resultOverlay = document.getElementById('result-overlay')!;
    this.missionTitle = document.getElementById('mission-title')!;
    this.missionSub = document.getElementById('mission-sub')!;
    this.hudStars = document.getElementById('hud-stars')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.notebookPanel = document.getElementById('notebook-panel')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnToggleNotebook = document.getElementById('btn-toggle-notebook') as HTMLButtonElement;
    this.btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
    this.btnResetWater = document.getElementById('btn-reset-water') as HTMLButtonElement;
    this.eqCanvas = document.getElementById('eq-graph') as HTMLCanvasElement;
    this.eqCtx = this.eqCanvas.getContext('2d');
    this.graphEqLabel = document.getElementById('graph-eq-label')!;
    this.roBlock = document.getElementById('ro-block')!;
    this.roWater = document.getElementById('ro-water')!;
    this.roTemps = document.getElementById('ro-temps')!;
    this.roHeat = document.getElementById('ro-heat')!;
    this.deduceLine1 = document.getElementById('deduce-line1')!;
    this.deduceLine2 = document.getElementById('deduce-line2')!;
    this.identifyBtnsWrap = document.getElementById('identify-btns')!;
    this.metalBtns = Array.from(
      this.identifyBtnsWrap.querySelectorAll<HTMLButtonElement>('button[data-metal]')
    );
    this.hintToast = document.getElementById('hint-toast')!;
    this.resultTitle = document.getElementById('result-title')!;
    this.resultStars = document.getElementById('result-stars')!;
    this.resultBreakdown = document.getElementById('result-breakdown')!;
    this.btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;

    this.bindEvents();
    this.setTitleVisible(true);
  }

  private bindEvents(): void {
    const startBtn = document.getElementById('btn-start-game')!;
    startBtn.addEventListener('click', () => {
      this.callbacks.onStartGame();
    });

    this.btnToggleNotebook.addEventListener('click', () => {
      this.notebookPanel.classList.toggle('collapsed');
      const hidden = this.notebookPanel.classList.contains('collapsed');
      this.btnToggleNotebook.textContent = hidden ? 'Notebook ▸' : 'Notebook';
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
    });

    this.btnHint.addEventListener('click', () => {
      this.showFormulaHint = !this.showFormulaHint;
      this.btnHint.textContent = this.showFormulaHint ? 'Hide Hint' : 'Formula Hint';
    });

    this.btnResetWater.addEventListener('click', () => {
      this.callbacks.onResetWater();
    });

    for (const btn of this.metalBtns) {
      btn.addEventListener('click', () => {
        const m = btn.dataset.metal as MaterialId;
        if (m) this.callbacks.onSelectMetal(m);
      });
    }

    document.getElementById('btn-retry-level')!.addEventListener('click', () => {
      this.hideResult();
      this.callbacks.onRetryLevel();
    });

    this.btnNextLevel.addEventListener('click', () => {
      this.hideResult();
      this.callbacks.onNextLevel();
    });
  }

  public setTitleVisible(visible: boolean): void {
    this.titleOverlay.classList.toggle('hidden', !visible);
    const hudRoot = document.getElementById('hud-root');
    if (hudRoot) {
      hudRoot.style.visibility = visible ? 'hidden' : 'visible';
    }
  }

  public showResult(opts: {
    passed: boolean;
    stars: number;
    title: string;
    breakdownLines: string[];
    isLastLevel: boolean;
  }): void {
    this.resultTitle.textContent = opts.title;
    const filled = '★'.repeat(Math.max(0, Math.min(3, opts.stars)));
    const empty = '☆'.repeat(3 - Math.max(0, Math.min(3, opts.stars)));
    this.resultStars.textContent = opts.passed ? `${filled}${empty}` : '☆☆☆';
    this.resultBreakdown.innerHTML = opts.breakdownLines.map((l) => `<div>${l}</div>`).join('');
    this.btnNextLevel.textContent = opts.isLastLevel ? 'Replay From #1' : 'Next Assignment';
    this.btnNextLevel.style.display = opts.passed ? 'inline-block' : 'none';
    this.resultOverlay.classList.remove('hidden');
  }

  public hideResult(): void {
    this.resultOverlay.classList.add('hidden');
  }

  public update(t: LiveTelemetry): void {
    const ch = t.challenge;
    if (ch.id !== this.lastChallengeId) {
      this.lastChallengeId = ch.id;
      this.showFormulaHint = false;
      this.btnHint.textContent = 'Formula Hint';
    }

    const modeBadge = ch.mode === 'identify' ? 'IDENTIFY' : 'THERMAL BATH';
    this.missionTitle.textContent = `[${ch.id}/${CHALLENGES.length}] ${ch.title}`;
    this.missionSub.textContent = `${modeBadge}: ${ch.subtitle}`;

    this.hudStars.textContent = `★ ${t.starsEarnedTotal}/${CHALLENGES.length * 3}`;
    this.hudScore.textContent = `${t.score} pts`;

    // Readouts
    this.roBlock.textContent = `${ch.blockMassG}g | ${t.blockTempC.toFixed(1)}°C`;
    this.roWater.textContent = `${ch.waterMassG}g | ${t.waterTempC.toFixed(1)}°C`;
    if (t.blockDropTempC !== null) {
      const eqStr = t.equilibrated ? `${t.waterTempC.toFixed(1)}°C` : '...';
      this.roTemps.textContent = `${t.blockDropTempC.toFixed(0)}°C → ${eqStr}`;
    } else {
      this.roTemps.textContent = `-- → --`;
    }
    this.roHeat.textContent = `${Math.round(t.heatTransferredJ)} J`;

    this.graphEqLabel.innerHTML = t.equilibrated
      ? `T<sub>eq</sub>: ${t.waterTempC.toFixed(1)}°C`
      : t.equilibrating
      ? `T<sub>w</sub>: ${t.waterTempC.toFixed(1)}°C`
      : `T<sub>eq</sub>: --`;

    // Identify vs Thermal Bath controls
    if (ch.mode === 'identify') {
      this.identifyBtnsWrap.style.display = 'grid';
      const canIdentify = t.equilibrated && t.deducedC !== null;
      for (const b of this.metalBtns) {
        b.disabled = !canIdentify;
      }

      if (t.deducedC !== null && t.equilibrated) {
        this.deduceLine1.innerHTML = `c = q / (m<sub>b</sub>·ΔT<sub>b</sub>) = ${Math.round(
          t.heatTransferredJ
        )} / (${ch.blockMassG}·${((t.blockDropTempC ?? t.waterTempC) - t.waterTempC).toFixed(1)})`;
        this.deduceLine2.textContent = `Deduced c = ${t.deducedC.toFixed(3)} J/g°C → Pick metal below!`;
      } else if (this.showFormulaHint) {
        this.deduceLine1.innerHTML = `Formula: c<sub>b</sub> = [m<sub>w</sub>·4.184·(T<sub>eq</sub> − T<sub>w,0</sub>)] / [m<sub>b</sub>·(T<sub>b,0</sub> − T<sub>eq</sub>)]`;
        this.deduceLine2.textContent = `Heat ingot past 120°C & drop into calorimeter.`;
      } else {
        this.deduceLine1.innerHTML = `Drop heated mystery ingot into the calorimeter to measure T<sub>eq</sub>.`;
        this.deduceLine2.textContent = '';
      }
    } else {
      this.identifyBtnsWrap.style.display = 'none';
      const mat = MATERIALS[ch.materialId];
      const targetC = ch.targetTempC ?? 35.0;
      const tolC = ch.toleranceC ?? 2.0;
      const reqBlockC = computeRequiredBlockTemp(
        ch.blockMassG,
        mat.specificHeat,
        ch.waterMassG,
        ch.waterInitialC,
        targetC
      );

      if (this.showFormulaHint) {
        this.deduceLine1.innerHTML = `Target ${targetC.toFixed(1)}°C (±${tolC.toFixed(1)}°C) with ${mat.name} (c=${mat.specificHeat}):`;
        this.deduceLine2.textContent = `Heat sample to ≈ ${reqBlockC.toFixed(1)}°C before dropping!`;
      } else {
        const qNeeded = Math.round(ch.waterMassG * WATER_SPECIFIC_HEAT * (targetC - ch.waterInitialC));
        this.deduceLine1.innerHTML = `Goal: T<sub>eq</sub> = ${targetC.toFixed(1)}°C (±${tolC.toFixed(1)}°C) • Need q = ${qNeeded} J`;
        this.deduceLine2.textContent = `Material: ${mat.name} (c = ${mat.specificHeat} J/g°C)`;
      }
    }

    // Bottom hint toast
    this.hintToast.textContent = t.hintText;
    this.hintToast.classList.toggle('alert', t.hintAlert);

    this.drawEquilibriumCurve(t);
  }

  private drawEquilibriumCurve(t: LiveTelemetry): void {
    const ctx = this.eqCtx;
    if (!ctx) return;
    const w = this.eqCanvas.width;
    const h = this.eqCanvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1d1511';
    ctx.fillRect(0, 0, w, h);

    const padL = 28;
    const padR = 8;
    const padT = 8;
    const padB = 16;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    // Grid lines
    ctx.strokeStyle = 'rgba(230, 198, 154, 0.16)';
    ctx.lineWidth = 1;
    const maxTemp = Math.max(
      100,
      Math.ceil(((t.blockDropTempC ?? t.blockTempC) + 20) / 50) * 50
    );
    const minTemp = 0;

    const toY = (temp: number): number => {
      const norm = Math.max(0, Math.min(1, (temp - minTemp) / (maxTemp - minTemp)));
      return padT + plotH * (1 - norm);
    };

    ctx.fillStyle = '#cbb396';
    ctx.font = '10px SpaceMono, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (const frac of [0, 0.5, 1]) {
      const val = Math.round(minTemp + (maxTemp - minTemp) * frac);
      const y = toY(val);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(`${val}°`, padL - 3, y);
    }

    // Thermal bath target band
    if (t.challenge.mode === 'thermal_bath' && t.challenge.targetTempC !== undefined) {
      const tc = t.challenge.targetTempC;
      const tol = t.challenge.toleranceC ?? 2.0;
      const yTop = toY(tc + tol);
      const yBot = toY(tc - tol);
      ctx.fillStyle = 'rgba(92, 214, 128, 0.25)';
      ctx.fillRect(padL, yTop, plotW, Math.max(4, yBot - yTop));
      ctx.strokeStyle = 'rgba(92, 214, 128, 0.85)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(padL, toY(tc));
      ctx.lineTo(w - padR, toY(tc));
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Axes
    ctx.strokeStyle = 'rgba(235, 205, 165, 0.45)';
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, h - padB);
    ctx.lineTo(w - padR, h - padB);
    ctx.stroke();

    // Time axis label
    ctx.fillStyle = '#b49a7c';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('Time (s)', padL + plotW / 2, h - 12);

    if (t.curve.length < 2) {
      ctx.fillStyle = 'rgba(235, 210, 175, 0.55)';
      ctx.font = '11px VarelaRound, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Awaiting calorimeter drop...', padL + plotW / 2, padT + plotH / 2);
      return;
    }

    const maxT = Math.max(4.5, t.curve[t.curve.length - 1].t);
    const toX = (sec: number): number => padL + (sec / maxT) * plotW;

    // Equilibrium dashed line
    if (t.targetEqTempC !== null) {
      const yEq = toY(t.targetEqTempC);
      ctx.strokeStyle = 'rgba(255, 215, 120, 0.65)';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(padL, yEq);
      ctx.lineTo(w - padR, yEq);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Block curve (glowing orange)
    ctx.strokeStyle = '#ff8438';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    t.curve.forEach((pt, idx) => {
      const x = toX(pt.t);
      const y = toY(pt.blockC);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Water curve (cyan blue)
    ctx.strokeStyle = '#4dd6ff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    t.curve.forEach((pt, idx) => {
      const x = toX(pt.t);
      const y = toY(pt.waterC);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
}
