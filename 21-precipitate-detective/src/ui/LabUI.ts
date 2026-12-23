import EventEmitter from 'eventemitter3';
import { COMPOUND_POOL, TUBE_LABELS } from '../chemistry';
import {
  GameMode,
  ReactionResult,
  SaveRecords,
  ScoreBreakdown,
  ScreenState,
  TubeState,
  WellState,
} from '../types';

export class LabUI {
  private bus: EventEmitter;

  // DOM references
  private titleOverlay = document.getElementById('title-overlay')!;
  private resultOverlay = document.getElementById('result-overlay')!;
  private topHud = document.getElementById('top-hud')!;
  private reactionBanner = document.getElementById('reaction-banner')!;
  private labDock = document.getElementById('lab-dock')!;

  private hudModeLabel = document.getElementById('hud-mode-label')!;
  private hudCaseVal = document.getElementById('hud-case-val')!;
  private hudScoreVal = document.getElementById('hud-score-val')!;
  private hudDropsVal = document.getElementById('hud-drops-val')!;
  private hudTimerPill = document.getElementById('hud-timer-pill')!;
  private hudTimerVal = document.getElementById('hud-timer-val')!;

  private btnMute = document.getElementById('btn-mute')!;
  private btnMenu = document.getElementById('btn-menu')!;

  private reactionDot = document.getElementById('reaction-dot')!;
  private reactionText = document.getElementById('reaction-text')!;

  private tabDeduction = document.getElementById('tab-deduction')!;
  private tabRules = document.getElementById('tab-rules')!;
  private panelDeduction = document.getElementById('panel-deduction')!;
  private panelRules = document.getElementById('panel-rules')!;

  private suspectPoolEl = document.getElementById('suspect-pool')!;
  private tubeAssignmentsEl = document.getElementById('tube-assignments')!;
  private assignedCountEl = document.getElementById('assigned-count')!;
  private diagnosisFeedbackEl = document.getElementById('diagnosis-feedback')!;

  private btnRestock = document.getElementById('btn-restock')!;
  private btnWash = document.getElementById('btn-wash')!;
  private btnSubmit = document.getElementById('btn-submit') as HTMLButtonElement;

  private btnStartCase = document.getElementById('btn-start-case')!;
  private btnStartEndless = document.getElementById('btn-start-endless')!;

  private recCases = document.getElementById('rec-cases')!;
  private recCaseScore = document.getElementById('rec-case-score')!;
  private recEndlessScore = document.getElementById('rec-endless-score')!;

  private resultEyebrow = document.getElementById('result-eyebrow')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultSubtitle = document.getElementById('result-subtitle')!;
  private resultTubes = document.getElementById('result-tubes')!;
  private resultBreakdown = document.getElementById('result-breakdown')!;
  private btnResultPrimary = document.getElementById('btn-result-primary')!;
  private btnResultMenu = document.getElementById('btn-result-menu')!;

  // Deduction UI state
  private suspectIds: string[] = [];
  private assignments: (string | null)[] = [null, null, null, null, null, null];
  private activeSlot = 0;
  private wellObservations: WellState[] = [];

  constructor(bus: EventEmitter) {
    this.bus = bus;
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStartCase.addEventListener('click', () => this.bus.emit('ui:start', 'case'));
    this.btnStartEndless.addEventListener('click', () => this.bus.emit('ui:start', 'endless'));

    this.btnMute.addEventListener('click', () => this.bus.emit('ui:toggleMute'));
    this.btnMenu.addEventListener('click', () => this.bus.emit('ui:menu'));

    this.tabDeduction.addEventListener('click', () => this.switchTab('deduction'));
    this.tabRules.addEventListener('click', () => this.switchTab('rules'));

    this.btnRestock.addEventListener('click', () => this.bus.emit('ui:restock'));
    this.btnWash.addEventListener('click', () => this.bus.emit('ui:wash'));
    this.btnSubmit.addEventListener('click', () => this.bus.emit('ui:submit', this.assignments.slice()));

    this.btnResultPrimary.addEventListener('click', () => this.bus.emit('ui:nextCase'));
    this.btnResultMenu.addEventListener('click', () => this.bus.emit('ui:menu'));
  }

  public switchTab(tab: 'deduction' | 'rules'): void {
    const isDed = tab === 'deduction';
    this.tabDeduction.classList.toggle('active', isDed);
    this.tabRules.classList.toggle('active', !isDed);
    this.panelDeduction.classList.toggle('hidden', !isDed);
    this.panelRules.classList.toggle('hidden', isDed);
    this.bus.emit('sfx:play', 'click');
  }

  public setScreen(screen: ScreenState): void {
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.resultOverlay.classList.toggle('hidden', screen !== 'solved' && screen !== 'gameover');

    const showGameplayChrome = screen === 'playing' || screen === 'solved';
    this.topHud.classList.toggle('hidden', !showGameplayChrome);
    this.reactionBanner.classList.toggle('hidden', screen !== 'playing');
    this.labDock.classList.toggle('hidden', !showGameplayChrome);
  }

  public setRecords(records: SaveRecords): void {
    this.recCases.textContent = String(records.casesSolvedTotal);
    this.recCaseScore.textContent = String(records.bestCaseScore);
    this.recEndlessScore.textContent = String(records.bestEndlessScore);
    this.setMuteLabel(records.muted);
  }

  public setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }

  public setupCase(
    mode: GameMode,
    caseNumber: number,
    caseTitle: string,
    suspectIds: string[]
  ): void {
    this.suspectIds = suspectIds.slice();
    this.assignments = [null, null, null, null, null, null];
    this.activeSlot = 0;
    this.wellObservations = [];
    this.diagnosisFeedbackEl.textContent = '';

    this.hudModeLabel.textContent = mode === 'endless' ? 'ENDLESS' : 'CASE';
    this.hudCaseVal.textContent = `#${String(caseNumber).padStart(2, '0')}`;
    this.hudTimerPill.classList.toggle('hidden', mode !== 'endless');

    this.setObservationBanner(
      '#38bdf8',
      `${caseTitle} — Tap a tube then a well, or tap any well to quick-mix!`
    );
    this.switchTab('deduction');
    this.renderDeductionPanel();
  }

  public updateHud(score: number, dropsUsed: number, timeRemaining: number, mode: GameMode): void {
    this.hudScoreVal.textContent = String(score);
    this.hudDropsVal.textContent = String(dropsUsed);
    if (mode === 'endless') {
      const secs = Math.max(0, Math.ceil(timeRemaining));
      this.hudTimerVal.textContent = `${secs}s`;
      this.hudTimerVal.classList.toggle('danger', secs <= 15);
    }
  }

  public setObservationBanner(dotCssColor: string, text: string): void {
    this.reactionDot.style.background = dotCssColor;
    this.reactionText.textContent = text;
  }

  public setDiagnosisFeedback(message: string, isError = true): void {
    this.diagnosisFeedbackEl.style.color = isError ? 'var(--accent-rose)' : 'var(--accent-emerald)';
    this.diagnosisFeedbackEl.textContent = message;
  }

  public updateWellObservations(wells: WellState[]): void {
    this.wellObservations = wells;
    this.renderTubeRows();
  }

  public getAssignments(): (string | null)[] {
    return this.assignments.slice();
  }

  public assignSuspectToActiveSlot(compoundId: string): void {
    // Swap or clear if already assigned elsewhere so each compound is unique
    const existingIdx = this.assignments.indexOf(compoundId);
    if (existingIdx !== -1 && existingIdx !== this.activeSlot) {
      this.assignments[existingIdx] = this.assignments[this.activeSlot];
    }
    this.assignments[this.activeSlot] = compoundId;

    // Advance activeSlot to next unassigned tube if any
    const nextEmpty = this.assignments.findIndex((a) => a === null);
    if (nextEmpty !== -1) {
      this.activeSlot = nextEmpty;
    }

    this.diagnosisFeedbackEl.textContent = '';
    this.bus.emit('sfx:play', 'click');
    this.bus.emit('ui:assignmentsChanged', this.assignments.slice());
    this.renderDeductionPanel();
  }

  private renderDeductionPanel(): void {
    this.renderSuspectChips();
    this.renderTubeRows();
    const count = this.assignments.filter((a) => a !== null).length;
    this.assignedCountEl.textContent = `${count} / 6`;
    this.btnSubmit.disabled = count < 6;
  }

  private renderSuspectChips(): void {
    this.suspectPoolEl.innerHTML = '';
    this.suspectIds.forEach((id) => {
      const comp = COMPOUND_POOL[id];
      if (!comp) return;
      const chip = document.createElement('button');
      chip.className = 'suspect-chip';
      const isAssigned = this.assignments.includes(id);
      const isActiveAssigned = this.assignments[this.activeSlot] === id;
      if (isAssigned) chip.classList.add('assigned');
      if (isActiveAssigned) chip.classList.add('selected');
      chip.textContent = comp.formula;
      chip.title = comp.name;
      chip.addEventListener('click', () => this.assignSuspectToActiveSlot(id));
      this.suspectPoolEl.appendChild(chip);
    });
  }

  private renderTubeRows(): void {
    this.tubeAssignmentsEl.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const row = document.createElement('div');
      row.className = 'tube-row' + (i === this.activeSlot ? ' active-slot' : '');

      const badge = document.createElement('div');
      badge.className = 'tube-badge';
      badge.textContent = TUBE_LABELS[i];

      // Gather observed precipitates involving Tube i
      const cluesDiv = document.createElement('div');
      cluesDiv.className = 'tube-clues';
      const observedColors: ReactionResult[] = [];
      this.wellObservations.forEach((w) => {
        if (w.result && (w.row === i || w.col === i)) {
          observedColors.push(w.result);
        }
      });

      if (observedColors.length === 0) {
        const emptySpan = document.createElement('span');
        emptySpan.className = 'clue-empty';
        emptySpan.textContent = 'Untested';
        cluesDiv.appendChild(emptySpan);
      } else {
        // Show colored precipitate pips first, then NR pips
        observedColors
          .sort((a, b) => Number(b.hasPrecipitate) - Number(a.hasPrecipitate))
          .forEach((res) => {
            const pip = document.createElement('span');
            pip.className = 'clue-pip';
            pip.style.background = res.cssColor;
            pip.title = res.colorLabel;
            cluesDiv.appendChild(pip);
          });
      }

      const assignedVal = document.createElement('div');
      const assignedId = this.assignments[i];
      assignedVal.className = 'tube-assigned-val' + (assignedId ? ' filled' : '');
      assignedVal.textContent =
        assignedId && COMPOUND_POOL[assignedId] ? COMPOUND_POOL[assignedId].formula : 'Assign...';

      row.appendChild(badge);
      row.appendChild(cluesDiv);
      row.appendChild(assignedVal);

      row.addEventListener('click', () => {
        this.activeSlot = i;
        this.bus.emit('sfx:play', 'click');
        this.renderDeductionPanel();
      });

      this.tubeAssignmentsEl.appendChild(row);
    }
  }

  public showCaseSolved(
    mode: GameMode,
    caseNumber: number,
    caseTitle: string,
    tubes: TubeState[],
    breakdown: ScoreBreakdown,
    totalScore: number
  ): void {
    this.resultEyebrow.textContent =
      mode === 'endless' ? `ENDLESS STREAK • CASE #${caseNumber}` : `CASE #${caseNumber} CLOSED`;
    this.resultTitle.textContent = 'DIAGNOSIS VERIFIED!';
    this.resultTitle.style.color = '#34d399';
    this.resultSubtitle.textContent =
      mode === 'endless'
        ? `${caseTitle} solved! +35s bonus time added to your bench clock.`
        : `${caseTitle} — All six reagents positively identified.`;

    this.renderResultTubes(tubes);

    const lines = [
      `<div class="score-line"><span>Base Identification</span><span>+${breakdown.baseScore}</span></div>`,
      `<div class="score-line"><span>Reagent Efficiency Bonus</span><span>+${breakdown.efficiencyBonus}</span></div>`,
    ];
    if (breakdown.timeBonus > 0) {
      lines.push(
        `<div class="score-line"><span>Speed Bonus</span><span>+${breakdown.timeBonus}</span></div>`
      );
    }
    if (breakdown.restockPenalty > 0) {
      lines.push(
        `<div class="score-line" style="color:#fbbf24;"><span>Fresh Vial Restocks</span><span>-${breakdown.restockPenalty}</span></div>`
      );
    }
    if (breakdown.wrongGuessPenalty > 0) {
      lines.push(
        `<div class="score-line" style="color:#fb7185;"><span>Wrong Submissions</span><span>-${breakdown.wrongGuessPenalty}</span></div>`
      );
    }
    lines.push(
      `<div class="score-line total"><span>Case Score (Total: ${totalScore})</span><span>+${breakdown.caseTotal}</span></div>`
    );
    this.resultBreakdown.innerHTML = lines.join('');

    this.btnResultPrimary.textContent = mode === 'endless' ? 'Next Case (+35s)' : 'Next Case';
    this.setScreen('solved');
  }

  public showEndlessGameOver(
    casesSolved: number,
    totalScore: number,
    bestEndlessScore: number,
    tubes: TubeState[]
  ): void {
    this.resultEyebrow.textContent = 'ENDLESS SHIFT COMPLETE';
    this.resultTitle.textContent = 'TIME EXPIRED';
    this.resultTitle.style.color = '#fb7185';
    this.resultSubtitle.textContent = `You solved ${casesSolved} forensic case${casesSolved === 1 ? '' : 's'} under time pressure. Here were the remaining tube identities:`;

    this.renderResultTubes(tubes);

    this.resultBreakdown.innerHTML = [
      `<div class="score-line"><span>Cases Solved</span><span>${casesSolved}</span></div>`,
      `<div class="score-line"><span>Final Endless Score</span><span>${totalScore}</span></div>`,
      `<div class="score-line total"><span>Best Endless Record</span><span>${bestEndlessScore}</span></div>`,
    ].join('');

    this.btnResultPrimary.textContent = 'Retry Endless';
    this.setScreen('gameover');
  }

  private renderResultTubes(tubes: TubeState[]): void {
    this.resultTubes.innerHTML = '';
    tubes.forEach((t) => {
      const comp = COMPOUND_POOL[t.compoundId];
      const div = document.createElement('div');
      div.className = 'result-tube';
      div.innerHTML = `<span>Tube ${t.label}</span><b>${comp ? comp.formula : t.compoundId}</b>`;
      this.resultTubes.appendChild(div);
    });
  }
}
