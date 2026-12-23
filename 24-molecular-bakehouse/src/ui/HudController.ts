import { AudioManager } from '../audio';
import { loadRecords, saveRecords } from '../platform';
import { FinalReportData, ShiftSummaryData } from '../scenes/FactoryScene';
import {
  GameStateSnapshot,
  PredictionOutcome,
  ReactantId,
  ShiftConfig,
  StoichiometrySolution,
} from '../types';

export interface HudActions {
  onStartGame: () => void;
  onSubmitPrediction: (limitingId: ReactantId, predictedYield: number) => void;
  onDismissAlarm: () => void;
  onRecyclePile: (id: ReactantId) => void;
  onNextShift: () => void;
  onRestartGame: () => void;
  onToggleTablet: (open: boolean) => void;
}

export class HudController {
  private audio: AudioManager;
  private actions: HudActions;

  private titleOverlay: HTMLElement;
  private topHud: HTMLElement;
  private tabletPanel: HTMLElement;
  private haltBanner: HTMLElement;
  private summaryModal: HTMLElement;
  private reportModal: HTMLElement;

  private shiftBadgeEl: HTMLElement;
  private profitValueEl: HTMLElement;
  private accuracyValueEl: HTMLElement;
  private surgePillEl: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private tabletToggleBtn: HTMLButtonElement;

  private selectedLimiting: ReactantId | null = null;
  private predictedYield = 4;
  private hintVisible = false;
  private tabletOpen = true;
  private lastShiftIndex = -1;
  private bestProfit = 0;
  private bestAccuracy = 0;

  constructor(audio: AudioManager, actions: HudActions) {
    this.audio = audio;
    this.actions = actions;

    this.titleOverlay = this.mustGet('title-overlay');
    this.topHud = this.mustGet('top-hud');
    this.tabletPanel = this.mustGet('supervisor-tablet');
    this.haltBanner = this.mustGet('halt-banner');
    this.summaryModal = this.mustGet('summary-modal');
    this.reportModal = this.mustGet('report-modal');

    this.shiftBadgeEl = this.mustGet('hud-shift');
    this.profitValueEl = this.mustGet('hud-profit');
    this.accuracyValueEl = this.mustGet('hud-accuracy');
    this.surgePillEl = this.mustGet('hud-surge');
    this.muteBtn = this.mustGet('btn-mute') as HTMLButtonElement;
    this.tabletToggleBtn = this.mustGet('btn-tablet-toggle') as HTMLButtonElement;

    this.bindStaticEvents();
    void this.hydrateRecords();
  }

  private mustGet(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }

  private async hydrateRecords(): Promise<void> {
    const rec = await loadRecords();
    this.bestProfit = rec.bestProfit;
    this.bestAccuracy = rec.bestAccuracy;
    const bestEl = document.getElementById('title-best-record');
    if (bestEl && this.bestProfit > 0) {
      bestEl.textContent = `Best Profit: $${this.bestProfit} • Best Accuracy: ${this.bestAccuracy}%`;
      bestEl.style.display = 'inline-block';
    }
  }

  private bindStaticEvents(): void {
    const startBtn = this.mustGet('btn-start-game');
    startBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.actions.onStartGame();
    });

    this.muteBtn.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.muteBtn.textContent = muted ? '🔇' : '🔊';
      this.muteBtn.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
    });

    this.tabletToggleBtn.addEventListener('click', () => {
      this.audio.play('click', 0.5);
      this.setTabletOpen(!this.tabletOpen);
    });

    const dismissBtn = this.mustGet('btn-dismiss-alarm');
    dismissBtn.addEventListener('click', () => {
      this.actions.onDismissAlarm();
    });

    const nextShiftBtn = this.mustGet('btn-next-shift');
    nextShiftBtn.addEventListener('click', () => {
      this.summaryModal.classList.add('hidden');
      this.actions.onNextShift();
    });

    const playAgainBtn = this.mustGet('btn-play-again');
    playAgainBtn.addEventListener('click', () => {
      this.reportModal.classList.add('hidden');
      this.actions.onRestartGame();
    });

    // Keyboard shortcuts: Enter/Space to start from title
    window.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !this.titleOverlay.classList.contains('hidden')) {
        e.preventDefault();
        this.audio.unlock();
        this.actions.onStartGame();
      }
    });
  }

  private setTabletOpen(open: boolean): void {
    this.tabletOpen = open;
    this.tabletPanel.classList.toggle('collapsed', !open);
    this.tabletToggleBtn.textContent = open ? '📋 HIDE' : '📋 TABLET';
    this.actions.onToggleTablet(open);
  }

  public renderState(
    snap: GameStateSnapshot,
    shift: ShiftConfig,
    solution: StoichiometrySolution,
    lastOutcome: PredictionOutcome | null
  ): void {
    const isTitle = snap.screen === 'title';
    const isPlaying = snap.screen === 'playing';
    const isGameOver = snap.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topHud.classList.toggle('hidden', isTitle);
    this.tabletPanel.classList.toggle('hidden', !isPlaying);

    if (!isPlaying) {
      this.haltBanner.classList.add('hidden');
      if (!isGameOver) {
        this.summaryModal.classList.add('hidden');
        this.reportModal.classList.add('hidden');
      }
      return;
    }

    // Reset tablet prediction inputs on new shift
    if (snap.shiftIndex !== this.lastShiftIndex) {
      this.lastShiftIndex = snap.shiftIndex;
      this.selectedLimiting = null;
      this.predictedYield = Math.max(1, shift.productCoeff * 3);
      this.hintVisible = false;
      this.summaryModal.classList.add('hidden');
      this.reportModal.classList.add('hidden');
      this.setTabletOpen(true);
    }

    // Auto-collapse tablet on narrow screens while line is running or recycling so factory floor is unobstructed
    if (window.innerWidth < 920 && (snap.phase === 'running' || snap.phase === 'recycling')) {
      if (this.tabletOpen) {
        this.setTabletOpen(false);
      }
    }

    // Update top HUD values
    this.shiftBadgeEl.textContent = `SHIFT ${snap.shiftNumber}/${snap.totalShifts}`;
    this.profitValueEl.textContent = `$${snap.score}`;
    this.accuracyValueEl.textContent = `${snap.accuracyPercent}%`;
    this.surgePillEl.classList.toggle('active', snap.energySurgeActive);
    this.surgePillEl.textContent = snap.energySurgeActive ? '⚡ SURGE 2x' : '⚡ NORMAL';

    // Halt warning banner
    if (snap.phase === 'halted') {
      const limSpec = shift.reactants.find((r) => r.id === solution.limitingId);
      const haltTitle = this.mustGet('halt-banner-title');
      const haltSub = this.mustGet('halt-banner-sub');
      haltTitle.textContent = `LINE HALTED — ${limSpec?.name.toUpperCase() ?? 'REACTANT'} DEPLETED!`;
      haltSub.textContent = `Limiting reactant hit 0 after ${snap.producedCount} ${shift.productPlural}. Pause alarm to recycle excess piles!`;
      this.haltBanner.classList.remove('hidden');
    } else {
      this.haltBanner.classList.add('hidden');
    }

    this.renderTabletContent(snap, shift, solution, lastOutcome);
  }

  private renderTabletContent(
    snap: GameStateSnapshot,
    shift: ShiftConfig,
    solution: StoichiometrySolution,
    lastOutcome: PredictionOutcome | null
  ): void {
    const body = this.mustGet('tablet-body');
    const productImg = shift.productKind === 'sandwich' ? 'assets/sprites/sandwich.png' : 'assets/sprites/tablet.png';

    const recipeTerms = shift.reactants
      .map(
        (r) => `
        <span class="eq-term">
          <strong class="eq-coeff">${r.coeff}</strong>
          <img src="assets/sprites/${r.spriteKey}.png" alt="${r.name}" class="eq-icon" />
          <span class="eq-name">${r.name}</span>
        </span>`
      )
      .join('<span class="eq-plus">+</span>');

    const stockCards = shift.reactants
      .map((r) => {
        const rem = snap.remainingStock[r.id] ?? 0;
        const isZero = rem === 0;
        const isSelected = this.selectedLimiting === r.id;
        return `
          <button type="button"
            class="stock-card ${isSelected ? 'selected' : ''} ${isZero ? 'depleted' : ''}"
            data-reactant-id="${r.id}"
            ${snap.phase !== 'predict' ? 'disabled' : ''}>
            <img src="assets/sprites/${r.spriteKey}.png" alt="${r.name}" class="stock-icon" />
            <div class="stock-meta">
              <div class="stock-name">${r.name}</div>
              <div class="stock-ratio">Needs ${r.coeff}/batch</div>
            </div>
            <div class="stock-qty">${rem}</div>
          </button>
        `;
      })
      .join('');

    let actionBlock = '';
    if (snap.phase === 'predict') {
      const hintHtml = this.hintVisible
        ? `<div class="hint-box">
             <strong>Formula:</strong> Batches = <code>Stock ÷ Coeff</code> (smallest wins!)<br/>
             <strong>Yield:</strong> <code>Min Batches × ${shift.productCoeff} ${shift.productPlural}</code>
           </div>`
        : '';

      actionBlock = `
        <div class="tablet-step">
          <div class="step-header">
            <span>1. TAP LIMITING REACTANT ABOVE</span>
            <button type="button" id="btn-hint" class="mini-btn">${this.hintVisible ? 'HIDE HINT' : '💡 HINT'}</button>
          </div>
          ${hintHtml}
        </div>
        <div class="tablet-step">
          <div class="step-header"><span>2. PREDICT THEORETICAL YIELD (${shift.productPlural.toUpperCase()})</span></div>
          <div class="yield-stepper">
            <button type="button" class="step-btn" data-delta="-5">-5</button>
            <button type="button" class="step-btn" data-delta="-1">-1</button>
            <div class="yield-readout" id="yield-readout">${this.predictedYield}</div>
            <button type="button" class="step-btn" data-delta="1">+1</button>
            <button type="button" class="step-btn" data-delta="5">+5</button>
          </div>
        </div>
        <button type="button" id="btn-start-line" class="primary-cta" ${this.selectedLimiting ? '' : 'disabled'}>
          ${this.selectedLimiting ? '▶ START PRODUCTION LINE' : 'SELECT LIMITING REACTANT'}
        </button>
      `;
    } else if (snap.phase === 'running') {
      const outcomeBadge = lastOutcome
        ? `<div class="feedback-pill ${lastOutcome.limitingCorrect && lastOutcome.yieldCorrect ? 'good' : lastOutcome.bonusProfit > 0 ? 'partial' : 'miss'}">
            ${
              lastOutcome.limitingCorrect && lastOutcome.yieldCorrect
                ? `★ PERFECT PREDICTION! +$${lastOutcome.bonusProfit}`
                : lastOutcome.bonusProfit > 0
                ? `✓ PARTIAL MATCH! +$${lastOutcome.bonusProfit}`
                : 'Watch which crate hits 0 first!'
            }
          </div>`
        : '';
      actionBlock = `
        ${outcomeBadge}
        <div class="live-status">
          <div class="status-row"><span>PRODUCED</span><strong>${snap.producedCount} / ${snap.theoreticalYield}</strong></div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${Math.min(100, (snap.producedCount / Math.max(1, snap.theoreticalYield)) * 100)}%"></div>
          </div>
          <div class="status-note">Robotic arms assembling ${shift.productPlural}...</div>
        </div>
      `;
    } else if (snap.phase === 'halted' || snap.phase === 'recycling') {
      const excessButtons = shift.reactants
        .filter((r) => (snap.remainingStock[r.id] ?? 0) > 0 && !snap.recycledPiles.includes(r.id))
        .map(
          (r) => `
            <button type="button" class="recycle-quick-btn" data-recycle-id="${r.id}">
              ♻ RECYCLE +${snap.remainingStock[r.id]} ${r.name.toUpperCase()}
            </button>`
        )
        .join('');

      actionBlock = `
        <div class="recycle-box">
          <div class="recycle-title">♻ EXCESS REACTANTS ON FLOOR</div>
          <div class="recycle-sub">Tap glowing excess piles on the floor (or below) to trigger an <strong>Energy Surge</strong>!</div>
          <div class="recycle-list">
            ${excessButtons || '<div class="surge-done">⚡ ALL EXCESS RECYCLED! SURGE ACTIVE!</div>'}
          </div>
        </div>
      `;
    } else {
      actionBlock = `<div class="status-note">Shift complete! Review your supervisor report.</div>`;
    }

    body.innerHTML = `
      <div class="shift-head">
        <div class="shift-title">${shift.title}</div>
        <div class="shift-sub">${shift.subtitle}</div>
      </div>
      <div class="recipe-card">
        <div class="recipe-label">STOICHIOMETRIC RECIPE</div>
        <div class="recipe-eq">
          ${recipeTerms}
          <span class="eq-arrow">→</span>
          <span class="eq-term product">
            <strong class="eq-coeff">${shift.productCoeff}</strong>
            <img src="${productImg}" alt="${shift.productName}" class="eq-icon" />
            <span class="eq-name">${shift.productCoeff === 1 ? shift.productName : shift.productPlural}</span>
          </span>
        </div>
      </div>
      <div class="stock-grid">${stockCards}</div>
      ${actionBlock}
    `;

    // Wire dynamic buttons inside tablet
    if (snap.phase === 'predict') {
      body.querySelectorAll<HTMLButtonElement>('.stock-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.audio.play('click', 0.5);
          this.selectedLimiting = btn.dataset.reactantId as ReactantId;
          this.renderTabletContent(snap, shift, solution, lastOutcome);
        });
      });

      const hintBtn = body.querySelector<HTMLButtonElement>('#btn-hint');
      hintBtn?.addEventListener('click', () => {
        this.audio.play('click', 0.5);
        this.hintVisible = !this.hintVisible;
        this.renderTabletContent(snap, shift, solution, lastOutcome);
      });

      body.querySelectorAll<HTMLButtonElement>('.step-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.audio.play('click', 0.45);
          const delta = Number(btn.dataset.delta || 0);
          this.predictedYield = Math.max(1, Math.min(40, this.predictedYield + delta));
          const readout = body.querySelector('#yield-readout');
          if (readout) readout.textContent = String(this.predictedYield);
        });
      });

      const startLineBtn = body.querySelector<HTMLButtonElement>('#btn-start-line');
      startLineBtn?.addEventListener('click', () => {
        if (!this.selectedLimiting) return;
        this.actions.onSubmitPrediction(this.selectedLimiting, this.predictedYield);
      });
    } else if (snap.phase === 'halted' || snap.phase === 'recycling') {
      body.querySelectorAll<HTMLButtonElement>('.recycle-quick-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const rid = btn.dataset.recycleId as ReactantId;
          this.actions.onRecyclePile(rid);
        });
      });
    }
  }

  public showShiftSummary(summary: ShiftSummaryData): void {
    const limSpec = summary.shift.reactants.find((r) => r.id === summary.solution.limitingId);
    const excessSummary = summary.shift.reactants
      .filter((r) => summary.solution.excessByReactant[r.id] > 0)
      .map((r) => `${summary.solution.excessByReactant[r.id]} ${r.name}`)
      .join(', ');

    const body = this.mustGet('summary-body');
    const predText = summary.predictionOutcome
      ? summary.predictionOutcome.limitingCorrect && summary.predictionOutcome.yieldCorrect
        ? `★ Spot-on! (+$${summary.predictionBonus})`
        : summary.predictionOutcome.bonusProfit > 0
        ? `✓ Partial match (+$${summary.predictionBonus})`
        : 'Missed — check Stock ÷ Coeff!'
      : '—';

    body.innerHTML = `
      <div class="summary-kicker">SHIFT ${summary.shift.shiftNumber} COMPLETE</div>
      <h2 class="summary-heading">${summary.shift.title}</h2>
      <div class="summary-grid">
        <div class="sum-cell"><span>Limiting Reactant</span><strong>${limSpec?.name ?? ''} (0 left)</strong></div>
        <div class="sum-cell"><span>Theoretical Yield</span><strong>${summary.solution.theoreticalYield} ${summary.shift.productPlural}</strong></div>
        <div class="sum-cell"><span>Excess Recycled</span><strong>${excessSummary || 'None'}</strong></div>
        <div class="sum-cell"><span>Prediction Bonus</span><strong>${predText}</strong></div>
        <div class="sum-cell"><span>Production Revenue</span><strong>+$${summary.productRevenue}</strong></div>
        <div class="sum-cell highlight"><span>Total Shift Profit</span><strong>+$${summary.totalShiftProfit}</strong></div>
      </div>
      ${
        summary.energySurgeEarned
          ? '<div class="surge-badge">⚡ ENERGY SURGE READY! Robotic arms run at 2x speed next shift!</div>'
          : ''
      }
    `;

    const nextBtn = this.mustGet('btn-next-shift');
    nextBtn.textContent = summary.shift.shiftNumber >= 6 ? 'VIEW FINAL REPORT →' : `START SHIFT ${summary.shift.shiftNumber + 1} →`;
    this.summaryModal.classList.remove('hidden');
  }

  public showFinalReport(report: FinalReportData): void {
    this.summaryModal.classList.add('hidden');
    const body = this.mustGet('report-body');
    body.innerHTML = `
      <div class="rank-seal rank-${report.rank}">${report.rank}</div>
      <h2 class="summary-heading">SHIFT ROTATION COMPLETE!</h2>
      <div class="summary-grid">
        <div class="sum-cell highlight"><span>Total Factory Profit</span><strong>$${report.totalProfit}</strong></div>
        <div class="sum-cell"><span>Prediction Accuracy</span><strong>${report.accuracyPercent}% (${report.predictionsPerfect}/${report.predictionsTotal})</strong></div>
        <div class="sum-cell"><span>Products Shipped</span><strong>${report.totalProductsMade}</strong></div>
        <div class="sum-cell"><span>Excess Units Recycled</span><strong>${report.totalExcessRecycled}</strong></div>
      </div>
    `;
    this.reportModal.classList.remove('hidden');

    if (report.totalProfit > this.bestProfit || report.accuracyPercent > this.bestAccuracy) {
      this.bestProfit = Math.max(this.bestProfit, report.totalProfit);
      this.bestAccuracy = Math.max(this.bestAccuracy, report.accuracyPercent);
      void saveRecords({
        bestProfit: this.bestProfit,
        bestAccuracy: this.bestAccuracy,
        shiftsCompleted: 6,
      });
    }
  }
}
