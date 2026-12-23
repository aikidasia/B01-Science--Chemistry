import { UPGRADE_CATALOG } from '../data/compounds';
import type {
  CompoundCategory,
  GameOverData,
  ShiftSummaryData,
  UpgradeState,
} from '../types';

export interface OverlayCallbacks {
  onStartGame: () => void;
  onRestartGame: () => void;
  onNextShift: () => void;
  onBuyUpgrade: (key: keyof UpgradeState) => void;
  onSelectRelabel: (chosenName: string) => boolean;
  onCloseRelabel: () => void;
  onOpenHandbook: () => void;
  onCloseHandbook: () => void;
  onTabFlip: () => void;
}

const HANDBOOK_HTML: Record<CompoundCategory, string> = {
  transition: `
    <h3>Transition Metal Ionic Compounds (Roman Numerals)</h3>
    <p>Transition metals (and tin/lead) can form more than one positive ion. Use a <strong>Roman numeral in parentheses</strong> to show the metal's exact charge—never use Greek prefixes.</p>
    <table class="handbook-table">
      <thead><tr><th>Formula</th><th>Charge Balance</th><th>Systematic Name</th></tr></thead>
      <tbody>
        <tr><td class="mono">FeO</td><td>O is 2&minus;, so Fe is 2+</td><td>Iron(II) oxide</td></tr>
        <tr><td class="mono">Fe₂O₃</td><td>3 O²&minus; = &minus;6 &rarr; 2 Fe³+</td><td>Iron(III) oxide</td></tr>
        <tr><td class="mono">CuSO₄</td><td>SO₄²&minus; is 2&minus;, so Cu is 2+</td><td>Copper(II) sulfate</td></tr>
        <tr><td class="mono">PbO₂</td><td>2 O²&minus; = &minus;4, so Pb is 4+</td><td>Lead(IV) oxide</td></tr>
      </tbody>
    </table>
  `,
  polyatomic: `
    <h3>Anion Endings: -ide, -ate, and -ite</h3>
    <p>Single-element nonmetal anions end in <strong>-ide</strong>. Polyatomic oxyanions end in <strong>-ate</strong> (more oxygen) or <strong>-ite</strong> (one fewer oxygen). Group 1, Group 2, and Al³+ never use Roman numerals or Greek prefixes.</p>
    <table class="handbook-table">
      <thead><tr><th>Anion</th><th>Name</th><th>Example</th></tr></thead>
      <tbody>
        <tr><td class="mono">N³&minus; / S²&minus; / Cl&minus;</td><td>nitride / sulfide / chloride</td><td>Na₃N &rarr; Sodium nitride</td></tr>
        <tr><td class="mono">NO₃&minus; / NO₂&minus;</td><td>nitrate / nitrite</td><td>NaNO₃ &rarr; Sodium nitrate</td></tr>
        <tr><td class="mono">SO₄²&minus; / SO₃²&minus;</td><td>sulfate / sulfite</td><td>K₂SO₃ &rarr; Potassium sulfite</td></tr>
        <tr><td class="mono">ClO₃&minus; / ClO₂&minus;</td><td>chlorate / chlorite</td><td>NaClO₃ &rarr; Sodium chlorate</td></tr>
        <tr><td class="mono">CO₃²&minus; / PO₄³&minus; / OH&minus;</td><td>carbonate / phosphate / hydroxide</td><td>CaCO₃ &rarr; Calcium carbonate</td></tr>
      </tbody>
    </table>
  `,
  covalent: `
    <h3>Molecular / Covalent Compounds (Greek Prefixes)</h3>
    <p>When <strong>two nonmetals</strong> bond, use Greek prefixes for atom counts and end the second element in <strong>-ide</strong>. Omit <em>mono-</em> on the first element, and drop trailing <em>a/o</em> before <em>oxide</em> (e.g., <em>monoxide</em>, <em>tetroxide</em>).</p>
    <table class="handbook-table">
      <thead><tr><th>Count</th><th>Prefix</th><th>Example</th></tr></thead>
      <tbody>
        <tr><td class="mono">1 / 2</td><td>mono- / di-</td><td>CO &rarr; Carbon monoxide &bull; CO₂ &rarr; Carbon dioxide</td></tr>
        <tr><td class="mono">3 / 4</td><td>tri- / tetra-</td><td>SO₃ &rarr; Sulfur trioxide &bull; N₂O₄ &rarr; Dinitrogen tetroxide</td></tr>
        <tr><td class="mono">5 / 6</td><td>penta- / hexa-</td><td>PCl₅ &rarr; Phosphorus pentachloride &bull; SF₆ &rarr; Sulfur hexafluoride</td></tr>
      </tbody>
    </table>
  `,
};

export class PortOverlays {
  private cb: OverlayCallbacks;
  private titleEl: HTMLElement;
  private titleBestEl: HTMLElement;
  private relabelEl: HTMLElement;
  private relabelFormulaEl: HTMLElement;
  private relabelHintEl: HTMLElement;
  private relabelChoicesEl: HTMLElement;
  private handbookEl: HTMLElement;
  private handbookContentEl: HTMLElement;
  private handbookTabs: HTMLButtonElement[];
  private shiftEl: HTMLElement;
  private shiftKickerEl: HTMLElement;
  private shiftScoreEl: HTMLElement;
  private shiftAccEl: HTMLElement;
  private shiftClearedEl: HTMLElement;
  private shiftCreditsEl: HTMLElement;
  private upgradeListEl: HTMLElement;
  private gameOverEl: HTMLElement;
  private goReasonEl: HTMLElement;
  private goScoreEl: HTMLElement;
  private goBestEl: HTMLElement;
  private goShiftsEl: HTMLElement;
  private goAccEl: HTMLElement;

  private currentChoices: string[] = [];
  private activeHandbookTab: CompoundCategory = 'transition';

  constructor(callbacks: OverlayCallbacks) {
    this.cb = callbacks;
    this.titleEl = document.getElementById('title-overlay')!;
    this.titleBestEl = document.getElementById('title-best-score')!;
    this.relabelEl = document.getElementById('relabel-overlay')!;
    this.relabelFormulaEl = document.getElementById('relabel-formula')!;
    this.relabelHintEl = document.getElementById('relabel-hint')!;
    this.relabelChoicesEl = document.getElementById('relabel-choices')!;
    this.handbookEl = document.getElementById('handbook-overlay')!;
    this.handbookContentEl = document.getElementById('handbook-content')!;
    this.handbookTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.handbook-tab'));
    this.shiftEl = document.getElementById('shift-overlay')!;
    this.shiftKickerEl = document.getElementById('shift-kicker')!;
    this.shiftScoreEl = document.getElementById('shift-score')!;
    this.shiftAccEl = document.getElementById('shift-accuracy')!;
    this.shiftClearedEl = document.getElementById('shift-cleared')!;
    this.shiftCreditsEl = document.getElementById('shift-credits')!;
    this.upgradeListEl = document.getElementById('upgrade-list')!;
    this.gameOverEl = document.getElementById('gameover-overlay')!;
    this.goReasonEl = document.getElementById('gameover-reason')!;
    this.goScoreEl = document.getElementById('go-score')!;
    this.goBestEl = document.getElementById('go-best')!;
    this.goShiftsEl = document.getElementById('go-shifts')!;
    this.goAccEl = document.getElementById('go-accuracy')!;

    this.bindEvents();
    this.renderHandbookTab('transition');
  }

  private bindEvents(): void {
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      this.cb.onStartGame();
    });
    document.getElementById('btn-title-handbook')?.addEventListener('click', () => {
      this.cb.onOpenHandbook();
    });
    document.getElementById('btn-relabel-close')?.addEventListener('click', () => {
      this.cb.onCloseRelabel();
    });
    document.getElementById('btn-handbook-close')?.addEventListener('click', () => {
      this.cb.onCloseHandbook();
    });
    document.getElementById('btn-next-shift')?.addEventListener('click', () => {
      this.cb.onNextShift();
    });
    document.getElementById('btn-restart-game')?.addEventListener('click', () => {
      this.cb.onRestartGame();
    });
    document.getElementById('btn-go-handbook')?.addEventListener('click', () => {
      this.cb.onOpenHandbook();
    });

    for (const tabBtn of this.handbookTabs) {
      tabBtn.addEventListener('click', () => {
        const tab = (tabBtn.dataset.tab as CompoundCategory) || 'transition';
        this.renderHandbookTab(tab);
        this.cb.onTabFlip();
      });
    }
  }

  public setBestScore(best: number): void {
    this.titleBestEl.textContent = `Best Record: ${best.toLocaleString()} pts`;
  }

  public showTitle(best: number): void {
    this.setBestScore(best);
    this.titleEl.classList.remove('hidden');
    this.relabelEl.classList.add('hidden');
    this.shiftEl.classList.add('hidden');
    this.gameOverEl.classList.add('hidden');
  }

  public hideAllModals(): void {
    this.titleEl.classList.add('hidden');
    this.relabelEl.classList.add('hidden');
    this.handbookEl.classList.add('hidden');
    this.shiftEl.classList.add('hidden');
    this.gameOverEl.classList.add('hidden');
  }

  public showRelabel(formula: string, choices: string[], ruleHint: string | null): void {
    this.currentChoices = [...choices];
    this.relabelFormulaEl.textContent = formula;
    if (ruleHint) {
      this.relabelHintEl.textContent = `Quick-Ref Tab: ${ruleHint}`;
      this.relabelHintEl.classList.remove('hidden');
    } else {
      this.relabelHintEl.classList.add('hidden');
    }

    this.relabelChoicesEl.innerHTML = '';
    choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'relabel-choice';
      btn.innerHTML = `<span class="choice-key">${idx + 1}</span><span>${choice}</span>`;
      btn.addEventListener('click', () => {
        const ok = this.cb.onSelectRelabel(choice);
        if (!ok) {
          btn.classList.add('wrong-shake');
          setTimeout(() => btn.classList.remove('wrong-shake'), 380);
        }
      });
      this.relabelChoicesEl.appendChild(btn);
    });

    this.relabelEl.classList.remove('hidden');
  }

  public triggerRelabelChoiceByIndex(index: number): void {
    if (this.relabelEl.classList.contains('hidden')) return;
    if (index < 0 || index >= this.currentChoices.length) return;
    const buttons = this.relabelChoicesEl.querySelectorAll<HTMLButtonElement>('.relabel-choice');
    buttons[index]?.click();
  }

  public hideRelabel(): void {
    this.relabelEl.classList.add('hidden');
    this.currentChoices = [];
  }

  public isRelabelOpen(): boolean {
    return !this.relabelEl.classList.contains('hidden');
  }

  public showHandbook(tab?: CompoundCategory): void {
    if (tab) {
      this.renderHandbookTab(tab);
    }
    this.handbookEl.classList.remove('hidden');
  }

  public hideHandbook(): void {
    this.handbookEl.classList.add('hidden');
  }

  public isHandbookOpen(): boolean {
    return !this.handbookEl.classList.contains('hidden');
  }

  private renderHandbookTab(tab: CompoundCategory): void {
    this.activeHandbookTab = tab;
    for (const btn of this.handbookTabs) {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    }
    this.handbookContentEl.innerHTML = HANDBOOK_HTML[this.activeHandbookTab];
  }

  public showShiftSummary(data: ShiftSummaryData): void {
    this.relabelEl.classList.add('hidden');
    this.handbookEl.classList.add('hidden');
    this.shiftKickerEl.textContent = `Shift ${data.shift} Cleared`;
    this.shiftScoreEl.textContent = String(data.score);
    this.shiftAccEl.textContent = `${data.accuracy}%`;
    this.shiftClearedEl.textContent = String(data.cleared);
    this.shiftCreditsEl.textContent = `${data.credits} cr`;

    this.upgradeListEl.innerHTML = '';
    for (const upg of UPGRADE_CATALOG) {
      const owned = data.upgrades[upg.key];
      const canAfford = data.credits >= upg.cost;
      const card = document.createElement('div');
      card.className = `upgrade-card${owned ? ' owned' : ''}`;
      card.innerHTML = `
        <div>
          <div class="upgrade-name">${upg.name}</div>
          <div class="upgrade-desc">${upg.description}</div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `upgrade-btn${owned ? ' owned-btn' : ''}`;
      if (owned) {
        btn.textContent = 'UNLOCKED';
        btn.disabled = true;
      } else {
        btn.textContent = `UNLOCK (${upg.cost} cr)`;
        btn.disabled = !canAfford;
        btn.addEventListener('click', () => this.cb.onBuyUpgrade(upg.key));
      }
      card.appendChild(btn);
      this.upgradeListEl.appendChild(card);
    }

    this.shiftEl.classList.remove('hidden');
  }

  public hideShiftSummary(): void {
    this.shiftEl.classList.add('hidden');
  }

  public showGameOver(data: GameOverData): void {
    this.relabelEl.classList.add('hidden');
    this.handbookEl.classList.add('hidden');
    this.shiftEl.classList.add('hidden');
    this.goReasonEl.textContent = data.reason;
    this.goScoreEl.textContent = String(data.score);
    this.goBestEl.textContent = String(data.bestScore);
    this.goShiftsEl.textContent = String(data.shift);
    this.goAccEl.textContent = `${data.accuracy}%`;
    this.gameOverEl.classList.remove('hidden');
  }
}
