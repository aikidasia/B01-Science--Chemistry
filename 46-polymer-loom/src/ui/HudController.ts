import {
  CATALYST_ORDER,
  CATALYSTS,
  CONTRACTS,
  MONOMER_ORDER,
  MONOMERS,
} from '../data/chemistry';
import type {
  ContractSpec,
  CrossLinkType,
  MonomerType,
  SaveData,
  TestMetrics,
  TestMode,
  TestResult,
  ToolMode,
} from '../types';
import { getTotalStars } from '../platform';

export interface HudCallbacks {
  onStartGame: () => void;
  onSelectTool: (tool: ToolMode) => void;
  onSelectMonomer: (monomer: MonomerType) => void;
  onSelectCatalyst: (catalyst: CrossLinkType) => void;
  onPreset: (preset: 'film' | 'rubber' | 'armor' | 'clear') => void;
  onSandboxMode: (mode: TestMode) => void;
  onRunTest: () => void;
  onStopTest: () => void;
  onOverdriveChange: (active: boolean) => void;
  onToggleMute: () => void;
  onSelectContract: (contractId: string) => void;
  onNextContract: () => void;
  onReweave: () => void;
}

export class HudController {
  private cb: HudCallbacks;

  private titleOverlay: HTMLElement;
  private hudRoot: HTMLElement;
  private btnStart: HTMLButtonElement;
  private contractModeEl: HTMLElement;
  private contractNameEl: HTMLElement;
  private objectivesEl: HTMLElement;
  private starsCountEl: HTMLElement;
  private btnMute: HTMLButtonElement;
  private statusPill: HTMLElement;

  private gaugeStressVal: HTMLElement;
  private gaugeStressFill: HTMLElement;
  private gaugeStretchVal: HTMLElement;
  private gaugeStretchFill: HTMLElement;
  private gaugeIntegrityVal: HTMLElement;
  private gaugeIntegrityFill: HTMLElement;
  private gaugeImpactCard: HTMLElement;
  private gaugeImpactVal: HTMLElement;
  private gaugeImpactFill: HTMLElement;

  private weaveDock: HTMLElement;
  private testDock: HTMLElement;
  private monomerPalette: HTMLElement;
  private catalystPalette: HTMLElement;
  private sandboxModeGroup: HTMLElement;
  private btnRunTest: HTMLButtonElement;
  private btnPullBoost: HTMLButtonElement;

  private resultModal: HTMLElement;
  private resTitle: HTMLElement;
  private resBadge: HTMLElement;
  private resStars: HTMLElement;
  private resUnlockBanner: HTMLElement;
  private resStress: HTMLElement;
  private resStretch: HTMLElement;
  private resIntegrity: HTMLElement;
  private resInsight: HTMLElement;
  private btnResNext: HTMLButtonElement;

  private contractsModal: HTMLElement;
  private contractsList: HTMLElement;

  private selectedTool: ToolMode = 'weave';
  private selectedMonomer: MonomerType = 'flex';
  private selectedCatalyst: CrossLinkType = 'flexible';
  private currentContract: ContractSpec = CONTRACTS[0];

  constructor(callbacks: HudCallbacks) {
    this.cb = callbacks;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudRoot = document.getElementById('hud-root')!;
    this.btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
    this.contractModeEl = document.getElementById('hud-contract-mode')!;
    this.contractNameEl = document.getElementById('hud-contract-name')!;
    this.objectivesEl = document.getElementById('hud-objectives')!;
    this.starsCountEl = document.getElementById('hud-stars-count')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.statusPill = document.getElementById('status-pill')!;

    this.gaugeStressVal = document.getElementById('gauge-stress-val')!;
    this.gaugeStressFill = document.getElementById('gauge-stress-fill')!;
    this.gaugeStretchVal = document.getElementById('gauge-stretch-val')!;
    this.gaugeStretchFill = document.getElementById('gauge-stretch-fill')!;
    this.gaugeIntegrityVal = document.getElementById('gauge-integrity-val')!;
    this.gaugeIntegrityFill = document.getElementById('gauge-integrity-fill')!;
    this.gaugeImpactCard = document.getElementById('gauge-impact-card')!;
    this.gaugeImpactVal = document.getElementById('gauge-impact-val')!;
    this.gaugeImpactFill = document.getElementById('gauge-impact-fill')!;

    this.weaveDock = document.getElementById('weave-dock')!;
    this.testDock = document.getElementById('test-dock')!;
    this.monomerPalette = document.getElementById('monomer-palette')!;
    this.catalystPalette = document.getElementById('catalyst-palette')!;
    this.sandboxModeGroup = document.getElementById('sandbox-mode-group')!;
    this.btnRunTest = document.getElementById('btn-run-test') as HTMLButtonElement;
    this.btnPullBoost = document.getElementById('btn-pull-boost') as HTMLButtonElement;

    this.resultModal = document.getElementById('result-modal')!;
    this.resTitle = document.getElementById('res-title')!;
    this.resBadge = document.getElementById('res-badge')!;
    this.resStars = document.getElementById('res-stars')!;
    this.resUnlockBanner = document.getElementById('res-unlock-banner')!;
    this.resStress = document.getElementById('res-stress')!;
    this.resStretch = document.getElementById('res-stretch')!;
    this.resIntegrity = document.getElementById('res-integrity')!;
    this.resInsight = document.getElementById('res-insight')!;
    this.btnResNext = document.getElementById('btn-res-next') as HTMLButtonElement;

    this.contractsModal = document.getElementById('contracts-modal')!;
    this.contractsList = document.getElementById('contracts-list')!;

    this.bindStaticEvents();
  }

  private bindStaticEvents(): void {
    this.btnStart.addEventListener('click', () => this.cb.onStartGame());

    // Tool buttons
    document.querySelectorAll('#tool-buttons button[data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tool = (btn as HTMLElement).dataset.tool as ToolMode;
        this.setTool(tool);
        this.cb.onSelectTool(tool);
      });
    });

    // Presets & Clear
    document.querySelectorAll('#preset-buttons button[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = (btn as HTMLElement).dataset.preset as 'film' | 'rubber' | 'armor';
        this.cb.onPreset(preset);
      });
    });
    document.getElementById('btn-clear')?.addEventListener('click', () => {
      this.cb.onPreset('clear');
    });

    // Sandbox test mode toggle
    document.querySelectorAll('#sandbox-mode-group button[data-sandbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = (btn as HTMLElement).dataset.sandbox as TestMode;
        document.querySelectorAll('#sandbox-mode-group button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.cb.onSandboxMode(mode);
      });
    });

    this.btnRunTest.addEventListener('click', () => this.cb.onRunTest());
    document.getElementById('btn-stop-test')?.addEventListener('click', () => this.cb.onStopTest());

    // Overdrive hold button (mouse + touch)
    const startBoost = (e: Event) => {
      e.preventDefault();
      this.cb.onOverdriveChange(true);
    };
    const endBoost = () => this.cb.onOverdriveChange(false);
    this.btnPullBoost.addEventListener('pointerdown', startBoost);
    window.addEventListener('pointerup', endBoost);
    window.addEventListener('pointercancel', endBoost);

    this.btnMute.addEventListener('click', () => this.cb.onToggleMute());

    document.getElementById('btn-contracts')?.addEventListener('click', () => {
      this.contractsModal.classList.remove('hidden');
    });
    document.getElementById('btn-close-contracts')?.addEventListener('click', () => {
      this.contractsModal.classList.add('hidden');
    });

    document.getElementById('btn-res-reweave')?.addEventListener('click', () => {
      this.resultModal.classList.add('hidden');
      this.cb.onReweave();
    });
    this.btnResNext.addEventListener('click', () => {
      this.resultModal.classList.add('hidden');
      this.cb.onNextContract();
    });
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudRoot.classList.add('hidden');
    this.resultModal.classList.add('hidden');
    this.contractsModal.classList.add('hidden');
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudRoot.classList.remove('hidden');
  }

  public setPhase(phase: 'weave' | 'test', activeMode: TestMode): void {
    if (phase === 'weave') {
      this.weaveDock.classList.remove('hidden');
      this.testDock.classList.add('hidden');
      this.resultModal.classList.add('hidden');
    } else {
      this.weaveDock.classList.add('hidden');
      this.testDock.classList.remove('hidden');
      if (activeMode === 'impact') {
        this.btnPullBoost.classList.add('hidden');
      } else {
        this.btnPullBoost.classList.remove('hidden');
      }
    }
  }

  public setTool(tool: ToolMode): void {
    this.selectedTool = tool;
    document.querySelectorAll('#tool-buttons button[data-tool]').forEach((b) => {
      b.classList.toggle('active', (b as HTMLElement).dataset.tool === tool);
    });
    if (tool === 'crosslink') {
      this.monomerPalette.classList.add('hidden');
      this.catalystPalette.classList.remove('hidden');
    } else {
      this.monomerPalette.classList.remove('hidden');
      this.catalystPalette.classList.add('hidden');
    }
  }

  public setStatus(text: string): void {
    this.statusPill.textContent = text;
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX Off' : 'SFX On';
  }

  public refreshProgress(save: SaveData, contract: ContractSpec, activeMode: TestMode): void {
    this.currentContract = contract;
    const totalStars = getTotalStars(save);
    this.starsCountEl.textContent = `${totalStars} / 18`;

    const modeLabel =
      activeMode === 'pull' ? 'PULL TEST' : activeMode === 'tear' ? 'TEAR TEST' : 'IMPACT TEST';
    this.contractModeEl.textContent = contract.isSandbox
      ? `SANDBOX • ${modeLabel}`
      : `CONTRACT ${contract.index} • ${modeLabel}`;
    this.contractNameEl.textContent = contract.name;

    this.sandboxModeGroup.classList.toggle('hidden', !contract.isSandbox);
    this.gaugeImpactCard.classList.toggle('hidden', activeMode !== 'impact');

    this.renderMonomerPalette(totalStars);
    this.renderCatalystPalette(totalStars);
    this.renderContractList(save, contract.id);
    this.renderObjectives(contract, null);
  }

  private renderMonomerPalette(totalStars: number): void {
    this.monomerPalette.innerHTML = '';
    for (const id of MONOMER_ORDER) {
      const m = MONOMERS[id];
      const locked = totalStars < m.unlockStars;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `monomer-btn${this.selectedMonomer === id && !locked ? ' active' : ''}`;
      btn.disabled = locked;
      btn.title = locked
        ? `Unlock at ${m.unlockStars} Mastery Stars`
        : `${m.name} (${m.chemistryLabel}) — ${m.shortTag}`;
      btn.innerHTML = `
        <img class="monomer-icon" src="${m.iconPath}" alt="${m.name}" />
        <span class="monomer-meta">
          <span class="monomer-name">${m.name}</span>
          <span class="monomer-tag">${locked ? `★ ${m.unlockStars} Req` : m.shortTag}</span>
        </span>
      `;
      btn.addEventListener('click', () => {
        if (locked) return;
        this.selectedMonomer = id;
        this.setTool('weave');
        this.cb.onSelectTool('weave');
        this.cb.onSelectMonomer(id);
        this.renderMonomerPalette(totalStars);
      });
      this.monomerPalette.appendChild(btn);
    }
  }

  private renderCatalystPalette(totalStars: number): void {
    this.catalystPalette.innerHTML = '';
    for (const id of CATALYST_ORDER) {
      const c = CATALYSTS[id];
      const locked = totalStars < c.unlockStars;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn-secondary${this.selectedCatalyst === id && !locked ? ' active' : ''}`;
      btn.disabled = locked;
      btn.style.borderColor = !locked && this.selectedCatalyst === id ? c.cssColor : '';
      btn.textContent = locked ? `${c.name} (★${c.unlockStars})` : `${c.name}`;
      btn.addEventListener('click', () => {
        if (locked) return;
        this.selectedCatalyst = id;
        this.cb.onSelectCatalyst(id);
        this.renderCatalystPalette(totalStars);
      });
      this.catalystPalette.appendChild(btn);
    }
  }

  private renderContractList(save: SaveData, activeId: string): void {
    this.contractsList.innerHTML = '';
    for (const c of CONTRACTS) {
      const stars = save.starsByContract[c.id] ?? 0;
      const starStr = c.isSandbox
        ? 'FREE LAB'
        : '★'.repeat(stars) + '☆'.repeat(Math.max(0, 3 - stars));
      const item = document.createElement('button');
      item.type = 'button';
      item.className = `contract-item${c.id === activeId ? ' active' : ''}`;
      item.innerHTML = `
        <div>
          <div class="contract-item-title">${c.isSandbox ? c.name : `${c.index}. ${c.name}`}</div>
          <div class="contract-item-desc">${c.summary}</div>
        </div>
        <div class="contract-item-stars">${starStr}</div>
      `;
      item.addEventListener('click', () => {
        this.contractsModal.classList.add('hidden');
        this.cb.onSelectContract(c.id);
      });
      this.contractsList.appendChild(item);
    }
  }

  public renderObjectives(contract: ContractSpec, metrics: TestMetrics | null): void {
    this.objectivesEl.innerHTML = '';
    if (contract.isSandbox) {
      const chip = document.createElement('span');
      chip.className = 'obj-chip';
      chip.textContent = 'Free Experiment';
      this.objectivesEl.appendChild(chip);
      return;
    }

    const t = contract.targets;
    const chips: Array<{ label: string; met: boolean }> = [];
    if (t.minStressN !== undefined) {
      chips.push({
        label: `≥ ${t.minStressN} N`,
        met: metrics ? metrics.peakStressN >= t.minStressN : false,
      });
    }
    if (t.minStretchPct !== undefined) {
      chips.push({
        label: `Stretch ≥ ${t.minStretchPct}%`,
        met: metrics ? metrics.peakStretchPct >= t.minStretchPct : false,
      });
    }
    if (t.maxStretchPct !== undefined) {
      chips.push({
        label: `Stretch ≤ ${t.maxStretchPct}%`,
        met: metrics ? metrics.peakStretchPct <= t.maxStretchPct && metrics.peakStressN >= (t.minStressN ?? 0) : false,
      });
    }
    if (t.requiredImpacts !== undefined) {
      chips.push({
        label: `Catch ${t.requiredImpacts} Drops`,
        met: metrics ? metrics.impactsCaught >= t.requiredImpacts : false,
      });
    }
    if (t.minBioRatio !== undefined) {
      chips.push({
        label: `≥ ${Math.round(t.minBioRatio * 100)}% Bio`,
        met: metrics ? metrics.bioRatio >= t.minBioRatio : false,
      });
    }
    chips.push({
      label: `Integrity ≥ ${t.minIntegrityPct}%`,
      met: metrics ? metrics.integrityPct >= t.minIntegrityPct : false,
    });

    for (const c of chips) {
      const span = document.createElement('span');
      span.className = `obj-chip${c.met ? ' met' : ''}`;
      span.textContent = c.met ? `✓ ${c.label}` : c.label;
      this.objectivesEl.appendChild(span);
    }
  }

  public updateGauges(metrics: TestMetrics, contract: ContractSpec): void {
    const stressMax = Math.max(100, contract.pullTargetN || 180);
    const stressPct = Math.min(100, (metrics.stressN / stressMax) * 100);
    this.gaugeStressVal.textContent = `${metrics.stressN} N`;
    this.gaugeStressFill.style.width = `${stressPct}%`;
    this.gaugeStressFill.style.backgroundColor =
      metrics.peakStrain > 0.8 ? '#ff3b5c' : metrics.peakStrain > 0.5 ? '#ffbe3b' : '#38e4ff';

    const stretchBar = Math.min(100, metrics.stretchPct);
    this.gaugeStretchVal.textContent = `${metrics.stretchPct}%`;
    this.gaugeStretchFill.style.width = `${stretchBar}%`;
    this.gaugeStretchFill.style.backgroundColor = '#5bf0ff';

    this.gaugeIntegrityVal.textContent = `${metrics.integrityPct}%`;
    this.gaugeIntegrityFill.style.width = `${Math.max(0, Math.min(100, metrics.integrityPct))}%`;
    this.gaugeIntegrityFill.style.backgroundColor =
      metrics.integrityPct < 45 ? '#ff3b5c' : metrics.integrityPct < 75 ? '#ffbe3b' : '#38e59b';

    if (!this.gaugeImpactCard.classList.contains('hidden')) {
      const req = Math.max(1, metrics.impactsRequired);
      this.gaugeImpactVal.textContent = `${metrics.impactsCaught} / ${req}`;
      this.gaugeImpactFill.style.width = `${Math.min(100, (metrics.impactsCaught / req) * 100)}%`;
      this.gaugeImpactFill.style.backgroundColor = '#ff704d';
    }

    this.renderObjectives(contract, metrics);
  }

  public showResult(result: TestResult, contract: ContractSpec, hasNext: boolean): void {
    this.resTitle.textContent = result.passed
      ? contract.isSandbox
        ? 'Sandbox Test Complete'
        : 'Contract Passed!'
      : 'Material Failed';
    this.resBadge.textContent = result.passed ? 'MATERIAL VERIFIED' : 'STRUCTURAL FAILURE';
    this.resBadge.style.color = result.passed ? '#38e59b' : '#ff3b5c';

    this.resStars.textContent = contract.isSandbox
      ? 'LAB DATA'
      : '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars);

    if (result.newlyUnlocked.length > 0) {
      this.resUnlockBanner.textContent = `Unlocked: ${result.newlyUnlocked.join(' & ')}!`;
      this.resUnlockBanner.classList.remove('hidden');
    } else {
      this.resUnlockBanner.classList.add('hidden');
    }

    this.resStress.textContent = `${result.metrics.peakStressN} N`;
    this.resStretch.textContent = `${result.metrics.peakStretchPct}%`;
    this.resIntegrity.textContent = `${result.metrics.integrityPct}%`;
    this.resInsight.textContent = result.insight;

    this.btnResNext.classList.toggle('hidden', !result.passed || !hasNext);
    this.resultModal.classList.remove('hidden');
  }
}
