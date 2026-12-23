import { METAL_ORDER, METALS, formatVoltage } from './data/chemistry';
import { MetalId } from './types';

export class FieldJournalUI {
  private overlay: HTMLElement | null;
  private body: HTMLElement | null;
  private progressEl: HTMLElement | null;
  private closeBtn: HTMLElement | null;
  private openState = false;
  private onCloseCb?: () => void;

  constructor(onClose?: () => void) {
    this.overlay = document.getElementById('journal-overlay');
    this.body = document.getElementById('journal-body');
    this.progressEl = document.getElementById('journal-progress');
    this.closeBtn = document.getElementById('journal-close-btn');
    this.onCloseCb = onClose;

    this.closeBtn?.addEventListener('click', () => this.close());
    this.overlay?.addEventListener('click', (ev) => {
      if (ev.target === this.overlay) {
        this.close();
      }
    });
  }

  public isOpen(): boolean {
    return this.openState;
  }

  public open(unlockedNotes: MetalId[], overclockUnlocked: boolean): void {
    this.render(unlockedNotes, overclockUnlocked);
    this.openState = true;
    this.overlay?.classList.add('open');
    this.overlay?.setAttribute('aria-hidden', 'false');
  }

  public close(): void {
    if (!this.openState) return;
    this.openState = false;
    this.overlay?.classList.remove('open');
    this.overlay?.setAttribute('aria-hidden', 'true');
    this.onCloseCb?.();
  }

  public toggle(unlockedNotes: MetalId[], overclockUnlocked: boolean): void {
    if (this.openState) {
      this.close();
    } else {
      this.open(unlockedNotes, overclockUnlocked);
    }
  }

  public render(unlockedNotes: MetalId[], overclockUnlocked: boolean): void {
    if (!this.body || !this.progressEl) return;
    const unlockedSet = new Set<MetalId>(unlockedNotes);
    this.progressEl.textContent = `DATA NOTES: ${unlockedSet.size} / ${METAL_ORDER.length} COLLECTED`;

    const ocClass = overclockUnlocked ? 'unlocked' : 'locked';
    const ocText = overclockUnlocked
      ? 'OVERCLOCK CIRCUIT (×1.25): UNLOCKED'
      : `OVERCLOCK CIRCUIT: COLLECT ${METAL_ORDER.length - unlockedSet.size} MORE NOTE${
          METAL_ORDER.length - unlockedSet.size === 1 ? '' : 'S'
        }`;

    const cardsHtml = METAL_ORDER.map((id) => {
      const m = METALS[id];
      const unlocked = unlockedSet.has(id);
      if (!unlocked) {
        return `
          <div class="note-card locked">
            <div class="note-card-top">
              <span class="note-metal">${m.id} — ${m.name}</span>
              <span class="note-e0">E° = ${formatVoltage(m.e0)}</span>
            </div>
            <div class="note-rxn">Electrolyte: ${m.solutionFormula}</div>
            <div class="note-desc">Power an off-grid outpost using ${m.name} to unlock full half-reaction field data.</div>
          </div>
        `;
      }
      return `
        <div class="note-card">
          <div class="note-card-top">
            <span class="note-metal">${m.id} / ${m.ionFormula} — ${m.name}</span>
            <span class="note-e0">E° = ${formatVoltage(m.e0)}</span>
          </div>
          <div class="note-rxn">Oxidation (Anode −): ${m.oxidationHalf}<br>Reduction (Cathode +): ${m.reductionHalf}</div>
          <div class="note-desc">${m.fieldNote}</div>
        </div>
      `;
    }).join('');

    this.body.innerHTML = `
      <div class="journal-formula-bar">
        <div class="journal-formula-eq">E°cell = E°cathode − E°anode &nbsp;(Spontaneous when E°cell &gt; 0)</div>
        <div class="journal-oc-badge ${ocClass}">${ocText}</div>
      </div>
      ${cardsHtml}
    `;
  }
}
