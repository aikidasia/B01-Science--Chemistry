import { calcDoseDeltaTf, formatFormulaBar, SOLUTE_LIST, SOLUTES } from './chemistry';
import { audio } from './audio';
import { RadioMessage, ScreenState, ShiftStats, SoluteId } from './types';

export interface UIActions {
  onStartGame: () => void;
  onSelectSolute: (id: SoluteId) => void;
  onSummaryPrimary: () => void;
}

export class DispatchUI {
  private soluteButtons = new Map<SoluteId, HTMLButtonElement>();
  private radioTimeout: number | null = null;
  private actions: UIActions;

  private elShiftNum = document.getElementById('hud-shift-num')!;
  private elShiftName = document.getElementById('hud-shift-name')!;
  private elBudget = document.getElementById('hud-budget')!;
  private elPassFill = document.getElementById('hud-pass-fill')!;
  private elPassPct = document.getElementById('hud-pass-pct')!;
  private elTimer = document.getElementById('hud-timer')!;
  private elTrucks = document.getElementById('hud-trucks')!;
  private elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private elRadioToast = document.getElementById('radio-toast')!;
  private elRadioTag = document.getElementById('radio-tag')!;
  private elRadioText = document.getElementById('radio-text')!;

  private elChemFormula = document.getElementById('chem-formula')!;
  private elChemTip = document.getElementById('chem-tip')!;
  private elSoluteBar = document.getElementById('solute-bar')!;

  private elUiLayer = document.getElementById('ui-layer')!;
  private elTitleOverlay = document.getElementById('title-overlay')!;
  private elBtnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private elControlsHint = document.getElementById('title-controls-hint')!;

  private elSummaryOverlay = document.getElementById('summary-overlay')!;
  private elSummaryKicker = document.getElementById('summary-kicker')!;
  private elSummaryTitle = document.getElementById('summary-title')!;
  private elSummarySub = document.getElementById('summary-subtitle')!;
  private elStatBudget = document.getElementById('stat-budget')!;
  private elStatPass = document.getElementById('stat-pass')!;
  private elStatGrade = document.getElementById('stat-grade')!;
  private elSummaryNote = document.getElementById('summary-note')!;
  private elBtnSummary = document.getElementById('btn-summary-action') as HTMLButtonElement;

  constructor(actions: UIActions) {
    this.actions = actions;
    this.buildSoluteCards();
    this.bindEvents();
    this.updatePointerHint();
  }

  private updatePointerHint(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (isCoarse) {
      this.elControlsHint.textContent =
        'Tap a solute below, then tap any freezing road pass to dispatch a snow-salt truck.';
    }
  }

  private buildSoluteCards(): void {
    this.elSoluteBar.innerHTML = '';
    SOLUTE_LIST.forEach((solute, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'solute-card';
      btn.dataset.solute = solute.id;
      const dt = calcDoseDeltaTf(solute);
      btn.innerHTML = `
        <div class="solute-top">
          <span class="solute-name">
            <span class="solute-dot" style="background:${solute.colorHex}"></span>
            ${solute.name}
          </span>
          <span class="solute-cost">$${solute.cost}</span>
        </div>
        <div class="solute-meta">
          <span class="solute-i">i = ${solute.vanTHoff}</span>
          <span>ΔT_f −${dt.toFixed(1)}°C</span>
        </div>
      `;
      btn.setAttribute('aria-label', `${solute.label}, i=${solute.vanTHoff}, $${solute.cost}, key ${idx + 1}`);
      btn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        audio.unlock();
        audio.play('click', 0.45);
        this.actions.onSelectSolute(solute.id);
      });
      this.elSoluteBar.appendChild(btn);
      this.soluteButtons.set(solute.id, btn);
    });
  }

  private bindEvents(): void {
    this.elBtnStart.addEventListener('click', () => {
      audio.unlock();
      audio.play('dispatch', 0.65);
      this.actions.onStartGame();
    });

    this.elBtnSummary.addEventListener('click', () => {
      audio.unlock();
      audio.play('click', 0.55);
      this.actions.onSummaryPrimary();
    });

    this.elBtnMute.addEventListener('click', (e) => {
      e.stopPropagation();
      audio.unlock();
      const muted = audio.toggleMute();
      this.elBtnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === '1') this.actions.onSelectSolute('sugar');
      else if (e.key === '2') this.actions.onSelectSolute('nacl');
      else if (e.key === '3') this.actions.onSelectSolute('cacl2');
      else if (e.key === '4') this.actions.onSelectSolute('mgcl2');
    });
  }

  public setReady(): void {
    this.elBtnStart.disabled = false;
  }

  public setScreen(screen: ScreenState): void {
    this.elUiLayer.classList.toggle('hidden', screen !== 'playing');
    this.elTitleOverlay.classList.toggle('hidden', screen !== 'title');
    this.elSummaryOverlay.classList.toggle(
      'hidden',
      screen !== 'shift_summary' && screen !== 'gameover' && screen !== 'victory'
    );
  }

  public updateHud(data: {
    shiftIndex: number;
    shiftName: string;
    budget: number;
    passability: number;
    timeRemaining: number;
    idleTrucks: number;
    totalTrucks: number;
    selectedSolute: SoluteId;
  }): void {
    this.elShiftNum.textContent = `SHIFT ${data.shiftIndex} / 3`;
    this.elShiftName.textContent = data.shiftName;
    this.elBudget.textContent = `$${Math.max(0, Math.round(data.budget))}`;
    this.elBudget.style.color = data.budget < 80 ? '#fca5a5' : '#fef7e6';

    const pct = Math.max(0, Math.min(100, Math.round(data.passability)));
    this.elPassPct.textContent = `${pct}%`;
    this.elPassFill.style.width = `${pct}%`;
    if (pct >= 65) {
      this.elPassFill.style.background = 'linear-gradient(90deg, #22c55e, #4ade80)';
    } else if (pct >= 35) {
      this.elPassFill.style.background = 'linear-gradient(90deg, #f59e0b, #fbbf24)';
    } else {
      this.elPassFill.style.background = 'linear-gradient(90deg, #dc2626, #f87171)';
    }

    const secs = Math.max(0, Math.ceil(data.timeRemaining));
    const mm = Math.floor(secs / 60);
    const ss = secs % 60;
    this.elTimer.textContent = `${mm}:${ss.toString().padStart(2, '0')}`;
    this.elTrucks.textContent = `${data.idleTrucks}/${data.totalTrucks}`;

    const solute = SOLUTES[data.selectedSolute];
    this.elChemFormula.textContent = formatFormulaBar(solute);
    this.elChemTip.textContent = solute.shortNote;

    for (const [id, btn] of this.soluteButtons.entries()) {
      const def = SOLUTES[id];
      btn.classList.toggle('selected', id === data.selectedSolute);
      btn.classList.toggle('unaffordable', data.budget < def.cost);
    }
  }

  public showRadio(msg: RadioMessage, durationMs = 4200): void {
    this.elRadioTag.textContent = msg.tag;
    this.elRadioText.textContent = msg.text;
    this.elRadioToast.classList.toggle('urgent', msg.urgent);
    this.elRadioToast.classList.add('visible');
    if (this.radioTimeout !== null) {
      window.clearTimeout(this.radioTimeout);
    }
    this.radioTimeout = window.setTimeout(() => {
      this.elRadioToast.classList.remove('visible');
      this.radioTimeout = null;
    }, durationMs);
  }

  public showSummary(mode: 'shift_summary' | 'victory' | 'gameover', stats: ShiftStats): void {
    this.setScreen(mode);
    this.elStatBudget.textContent = `$${Math.max(0, Math.round(stats.budgetLeft))}`;
    this.elStatPass.textContent = `${Math.round(stats.passability)}%`;
    this.elStatGrade.textContent = stats.grade;
    this.elSummaryNote.textContent = stats.note;

    if (mode === 'shift_summary') {
      this.elSummaryKicker.textContent = `SHIFT ${stats.shiftIndex} COMPLETE`;
      this.elSummaryTitle.textContent = `${stats.shiftName} Cleared!`;
      this.elSummarySub.textContent =
        'Mountain passes stayed open and commuters made it home safely.';
      this.elBtnSummary.textContent = `START SHIFT ${stats.shiftIndex + 1}`;
    } else if (mode === 'victory') {
      this.elSummaryKicker.textContent = 'BLIZZARD SURVIVED';
      this.elSummaryTitle.textContent = 'Valley Highways Saved!';
      this.elSummarySub.textContent =
        'All 3 shifts complete! Your colligative chemistry strategy kept the valley moving.';
      this.elBtnSummary.textContent = 'PLAY AGAIN';
    } else {
      this.elSummaryKicker.textContent = 'HIGHWAY GRIDLOCK';
      this.elSummaryTitle.textContent = 'Passes Froze Over!';
      this.elSummarySub.textContent =
        'Passability hit 0%. Match higher van ’t Hoff (i=3) solutes to deep freezes and save budget on mild frosts!';
      this.elBtnSummary.textContent = 'RETRY SHIFT';
    }
  }
}
