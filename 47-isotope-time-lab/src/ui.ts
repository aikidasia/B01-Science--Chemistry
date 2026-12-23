import EventEmitter from 'eventemitter3';
import {
  ISOTOPES,
  MAX_HALF_LIFE_STEP,
  SPECIMENS,
  STANDARD_CASE_COUNT,
  TOTAL_ATOMS,
  formatAge,
  formatPercent,
  formatRatio,
  parentAtomsAtStep,
  parentPercentAtStep,
} from './data/specimens';
import type { Specimen } from './types';

export interface UIEvents {
  start: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  lockIn: () => void;
  flagForgery: () => void;
  selectCase: (index: number) => void;
  nextCase: () => void;
  toggleMute: () => void;
}

export class LabUI extends EventEmitter<UIEvents> {
  private hudLayer = document.getElementById('hud-layer')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private factOverlay = document.getElementById('fact-overlay')!;
  private guideOverlay = document.getElementById('guide-overlay')!;
  private hintBanner = document.getElementById('hint-banner')!;

  private caseLabel = document.getElementById('hud-case-label')!;
  private isotopeTag = document.getElementById('hud-isotope-tag')!;
  private scoreBadge = document.getElementById('hud-score')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;

  private dossierTitle = document.getElementById('dossier-title')!;
  private dossierWing = document.getElementById('dossier-wing')!;
  private dossierNote = document.getElementById('dossier-note')!;

  private specTarget = document.getElementById('spec-target')!;
  private specCurrent = document.getElementById('spec-current')!;
  private specAge = document.getElementById('spec-age')!;
  private clockUnit = document.getElementById('clock-halflife-unit')!;
  private clockStepDisplay = document.getElementById('clock-step-display')!;
  private geigerCpmVal = document.getElementById('geiger-cpm-val')!;
  private geigerBarFill = document.getElementById('geiger-bar-fill') as HTMLElement;

  private btnStepBack = document.getElementById('btn-step-back') as HTMLButtonElement;
  private btnStepFwd = document.getElementById('btn-step-fwd') as HTMLButtonElement;
  private btnLockIn = document.getElementById('btn-lock-in') as HTMLButtonElement;
  private btnFlagForgery = document.getElementById('btn-flag-forgery') as HTMLButtonElement;
  private archiveDots = document.getElementById('archive-dots')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private titleControlsHint = document.getElementById('title-controls-hint')!;

  private factStamp = document.getElementById('fact-stamp')!;
  private factTitle = document.getElementById('fact-title')!;
  private factEra = document.getElementById('fact-era')!;
  private factBody = document.getElementById('fact-body')!;
  private factUnlockBanner = document.getElementById('fact-unlock-banner')!;
  private btnFactNext = document.getElementById('btn-fact-next') as HTMLButtonElement;
  private btnGuideClose = document.getElementById('btn-guide-close') as HTMLButtonElement;

  private hintTimeout: number | null = null;

  constructor() {
    super();
    this.bindEvents();
    this.updatePointerHint();
  }

  private updatePointerHint(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.titleControlsHint.textContent = 'Tap −1 / +1 HL to Step Clock • Tap Lock In Era';
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.emit('start'));
    this.btnStepBack.addEventListener('click', () => this.emit('stepBackward'));
    this.btnStepFwd.addEventListener('click', () => this.emit('stepForward'));
    this.btnLockIn.addEventListener('click', () => this.emit('lockIn'));
    this.btnFlagForgery.addEventListener('click', () => this.emit('flagForgery'));
    this.btnMute.addEventListener('click', () => this.emit('toggleMute'));

    this.btnFactNext.addEventListener('click', () => {
      this.hideFactModal();
      this.emit('nextCase');
    });

    this.btnGuide.addEventListener('click', () => {
      this.guideOverlay.classList.remove('hud-hidden');
    });

    this.btnGuideClose.addEventListener('click', () => {
      this.guideOverlay.classList.add('hud-hidden');
    });
  }

  public setStartReady(ready: boolean): void {
    this.btnStart.disabled = !ready;
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hud-hidden');
    this.hudLayer.classList.add('hud-hidden');
    this.factOverlay.classList.add('hud-hidden');
    this.guideOverlay.classList.add('hud-hidden');
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hud-hidden');
    this.hudLayer.classList.remove('hud-hidden');
  }

  public isModalOpen(): boolean {
    return (
      !this.titleOverlay.classList.contains('hud-hidden') ||
      !this.factOverlay.classList.contains('hud-hidden') ||
      !this.guideOverlay.classList.contains('hud-hidden')
    );
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTED' : 'AUDIO ON';
  }

  public renderState(params: {
    specimen: Specimen;
    step: number;
    score: number;
    solvedIds: Set<string>;
    forgeryWingUnlocked: boolean;
  }): void {
    const { specimen, step, score, solvedIds, forgeryWingUnlocked } = params;
    const iso = ISOTOPES[specimen.isotope];

    this.caseLabel.textContent = `CASE ${specimen.index + 1}/${SPECIMENS.length}`;
    this.isotopeTag.textContent = `${iso.id} • ${iso.halfLifeLabel}`;
    this.isotopeTag.className = specimen.isForgery
      ? 'isotope-tag forgery'
      : iso.tagClass;

    this.scoreBadge.textContent = `DATED ${solvedIds.size}/${SPECIMENS.length} • ${score} PTS`;

    this.dossierTitle.textContent = specimen.name;
    this.dossierWing.textContent = specimen.wing === 'forgery' ? 'FORGERY WING' : 'STANDARD';
    this.dossierWing.className =
      specimen.wing === 'forgery' ? 'dossier-wing forgery-wing' : 'dossier-wing';
    this.dossierNote.textContent = specimen.dossierNote;

    const targetPct = parentPercentAtStep(specimen.targetHalfLives);
    const targetRatio = formatRatio(specimen.targetHalfLives);
    this.specTarget.textContent = `${formatPercent(targetPct)} (${targetRatio})`;

    const curAtoms = parentAtomsAtStep(step);
    const curPct = parentPercentAtStep(step);
    const curRatio = formatRatio(step);
    const isMatched = step === specimen.targetHalfLives;

    this.specCurrent.textContent = `${formatPercent(curPct)} (${curRatio})`;
    this.specCurrent.className = isMatched ? 'spec-val match' : 'spec-val';

    this.specAge.textContent = formatAge(specimen.isotope, step);
    this.clockUnit.textContent = `1 HL = ${iso.halfLifeLabel}`;
    this.clockStepDisplay.innerHTML = `${step} HL<small>${curAtoms} / ${TOTAL_ATOMS}</small>`;

    // Geiger activity meter scales directly with remaining unstable parent nuclei
    const cpm = Math.round(curAtoms * 10);
    this.geigerCpmVal.textContent = `${cpm} CPM`;
    this.geigerBarFill.style.width = `${Math.max(2, curPct)}%`;

    this.btnStepBack.disabled = step <= 0;

    // Highlight +1 HL as Quantum Reset when at the last 1 atom!
    if (step >= MAX_HALF_LIFE_STEP) {
      this.btnStepFwd.textContent = 'RESET';
      this.btnStepFwd.classList.add('quantum-ready');
      this.btnStepFwd.title = 'Over-decay past 1 atom to trigger Quantum Reset';
    } else {
      this.btnStepFwd.textContent = '+1 HL';
      this.btnStepFwd.classList.remove('quantum-ready');
      this.btnStepFwd.title = 'Step forward 1 half-life (50% decay)';
    }

    // Show FLAG AS FORGERY button once forgery wing is unlocked (or on forgery cases)
    if (forgeryWingUnlocked || specimen.wing === 'forgery') {
      this.btnFlagForgery.classList.remove('hud-hidden');
    } else {
      this.btnFlagForgery.classList.add('hud-hidden');
    }

    this.renderArchiveDots(specimen.index, solvedIds, forgeryWingUnlocked);
  }

  private renderArchiveDots(
    activeIndex: number,
    solvedIds: Set<string>,
    forgeryWingUnlocked: boolean
  ): void {
    this.archiveDots.innerHTML = '';
    SPECIMENS.forEach((spec, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const locked = spec.wing === 'forgery' && !forgeryWingUnlocked;
      const solved = solvedIds.has(spec.id);
      const classes = ['case-dot'];
      if (idx === activeIndex) classes.push('active');
      if (solved) classes.push('solved');
      if (locked) classes.push('locked');
      if (spec.wing === 'forgery') classes.push('forgery-slot');

      btn.className = classes.join(' ');
      btn.disabled = locked;
      btn.textContent = locked ? `F${idx - STANDARD_CASE_COUNT + 1}` : solved ? '✓' : `${idx + 1}`;
      btn.title = locked
        ? `Master all ${STANDARD_CASE_COUNT} standard specimens to unlock Special Exhibit`
        : `${spec.name} (${spec.isotope})`;

      btn.addEventListener('click', () => {
        if (!locked) this.emit('selectCase', idx);
      });
      this.archiveDots.appendChild(btn);
    });
  }

  public showHint(message: string, tone: 'hint' | 'quantum' | 'success' = 'hint'): void {
    if (this.hintTimeout !== null) {
      window.clearTimeout(this.hintTimeout);
    }
    this.hintBanner.textContent = message;
    this.hintBanner.className = `brass-plate visible ${tone === 'hint' ? '' : tone}`;
    this.hintTimeout = window.setTimeout(() => {
      this.hintBanner.classList.remove('visible');
      this.hintTimeout = null;
    }, 4200);
  }

  public showFactModal(params: {
    specimen: Specimen;
    justUnlockedForgeryWing: boolean;
    allSolved: boolean;
  }): void {
    const { specimen, justUnlockedForgeryWing, allSolved } = params;
    this.factStamp.textContent = specimen.isForgery ? 'FORGERY EXPOSED' : 'ERA CONFIRMED';
    this.factStamp.className = specimen.isForgery ? 'fact-stamp forgery' : 'fact-stamp';
    this.factTitle.textContent = specimen.name;
    this.factEra.textContent = `${specimen.eraName} • ${specimen.isotope}`;
    this.factBody.textContent = specimen.museumFact;

    if (justUnlockedForgeryWing) {
      this.factUnlockBanner.classList.remove('hud-hidden');
    } else {
      this.factUnlockBanner.classList.add('hud-hidden');
    }

    this.btnFactNext.textContent = allSolved ? 'PLAY AGAIN / EXPLORE' : 'NEXT SPECIMEN';
    this.factOverlay.classList.remove('hud-hidden');
  }

  public hideFactModal(): void {
    this.factOverlay.classList.add('hud-hidden');
  }
}
