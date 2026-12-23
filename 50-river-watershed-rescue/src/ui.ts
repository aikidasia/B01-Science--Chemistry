import {
  getHealthBadgeColor,
  getRequiredNeutralizeDose,
  getRequiredPrecipDose,
  TARGET_DO_MIN,
  TARGET_METALS_MAX,
  TARGET_PH_MAX,
  TARGET_PH_MIN,
  TARGET_TEMP_MAX,
} from './chemistry';
import { GameScreen, ReagentType, RegionId, StationState, SupplyInventory } from './types';

export interface UIActions {
  onStartGame: () => void;
  onRestartGame: () => void;
  onToggleMute: () => void;
  onSelectStation: (id: string | null) => void;
  onDeployDose: (stationId: string, reagent: ReagentType, doseMol: number) => void;
  onDeployTurbine: (stationId: string) => void;
  onDeployDam: (stationId: string) => void;
  onHaulCrate: () => void;
  onToggleRegion: () => void;
}

export class GameUI {
  private actions: UIActions;
  private selectedStationId: string | null = null;
  private activeTab: 'neutralize' | 'precipitate' | 'units' = 'neutralize';
  private selectedReagent: 'base' | 'acid' = 'base';
  private neutDose = 40;
  private precipDose = 35;

  // Cached DOM references
  private hudLayer = document.getElementById('hud-layer')!;
  private overlayTitle = document.getElementById('overlay-title')!;
  private overlayEnd = document.getElementById('overlay-end')!;
  private stationDrawer = document.getElementById('station-drawer')!;
  private toastContainer = document.getElementById('toast-container')!;
  private quickNav = document.getElementById('station-quick-nav')!;

  private healthVal = document.getElementById('hud-health-val')!;
  private healthFill = document.getElementById('hud-health-fill')!;
  private stationsVal = document.getElementById('hud-stations-val')!;
  private scoreVal = document.getElementById('hud-score-val')!;
  private invBase = document.getElementById('inv-base')!;
  private invAcid = document.getElementById('inv-acid')!;
  private invPrecip = document.getElementById('inv-precip')!;
  private invKits = document.getElementById('inv-kits')!;
  private heliTimer = document.getElementById('hud-heli-timer')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnRegion = document.getElementById('btn-region-toggle') as HTMLButtonElement;
  private btnWinch = document.getElementById('btn-winch-haul') as HTMLButtonElement;

  private drName = document.getElementById('dr-name')!;
  private drMeta = document.getElementById('dr-meta')!;
  private valPh = document.getElementById('val-ph')!;
  private valDo = document.getElementById('val-do')!;
  private valMetals = document.getElementById('val-metals')!;
  private valTemp = document.getElementById('val-temp')!;
  private barPh = document.getElementById('bar-ph')!;
  private barDo = document.getElementById('bar-do')!;
  private barMetals = document.getElementById('bar-metals')!;
  private barTemp = document.getElementById('bar-temp')!;
  private cardPh = document.getElementById('card-ph')!;
  private cardDo = document.getElementById('card-do')!;
  private cardMetals = document.getElementById('card-metals')!;
  private cardTemp = document.getElementById('card-temp')!;

  private btnReagentBase = document.getElementById('btn-reagent-base') as HTMLButtonElement;
  private btnReagentAcid = document.getElementById('btn-reagent-acid') as HTMLButtonElement;
  private eqNeutralize = document.getElementById('eq-neutralize')!;
  private guideNeutralize = document.getElementById('guide-neutralize')!;
  private guidePrecip = document.getElementById('guide-precip')!;
  private sliderNeut = document.getElementById('slider-neut') as HTMLInputElement;
  private sliderPrecip = document.getElementById('slider-precip') as HTMLInputElement;
  private doseNeutVal = document.getElementById('dose-neut-val')!;
  private dosePrecipVal = document.getElementById('dose-precip-val')!;
  private btnDeployNeut = document.getElementById('btn-deploy-neut') as HTMLButtonElement;
  private btnDeployPrecip = document.getElementById('btn-deploy-precip') as HTMLButtonElement;
  private btnDeployTurbine = document.getElementById('btn-deploy-turbine') as HTMLButtonElement;
  private btnDeployDam = document.getElementById('btn-deploy-dam') as HTMLButtonElement;
  private unitAerStatus = document.getElementById('unit-aer-status')!;
  private unitDamStatus = document.getElementById('unit-dam-status')!;

  private endKicker = document.getElementById('end-kicker')!;
  private endTitle = document.getElementById('end-title')!;
  private endDesc = document.getElementById('end-desc')!;
  private endScore = document.getElementById('end-score')!;
  private endAccuracy = document.getElementById('end-accuracy')!;
  private endBest = document.getElementById('end-best')!;

  private lastQuickNavSignature = '';

  constructor(actions: UIActions) {
    this.actions = actions;
    this.bindEvents();
  }

  private bindEvents(): void {
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      this.actions.onStartGame();
    });
    document.getElementById('btn-restart-game')?.addEventListener('click', () => {
      this.actions.onRestartGame();
    });
    this.btnMute.addEventListener('click', () => this.actions.onToggleMute());
    this.btnRegion.addEventListener('click', () => this.actions.onToggleRegion());
    this.btnWinch.addEventListener('click', () => this.actions.onHaulCrate());

    document.getElementById('dr-close')?.addEventListener('click', () => {
      this.actions.onSelectStation(null);
    });

    // Tabs
    document.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab as 'neutralize' | 'precipitate' | 'units';
        this.setActiveTab(tab);
      });
    });

    // Reagent selector
    this.btnReagentBase.addEventListener('click', () => {
      this.selectedReagent = 'base';
      this.syncReagentButtons();
    });
    this.btnReagentAcid.addEventListener('click', () => {
      this.selectedReagent = 'acid';
      this.syncReagentButtons();
    });

    // Dose sliders
    this.sliderNeut.addEventListener('input', () => {
      this.neutDose = Number(this.sliderNeut.value);
      this.doseNeutVal.textContent = `${this.neutDose} mol`;
    });
    this.sliderPrecip.addEventListener('input', () => {
      this.precipDose = Number(this.sliderPrecip.value);
      this.dosePrecipVal.textContent = `${this.precipDose} mol`;
    });

    // Step buttons
    document.querySelectorAll<HTMLButtonElement>('[data-neut-delta]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = Number(btn.dataset.neutDelta || 0);
        this.neutDose = Math.max(5, Math.min(140, this.neutDose + delta));
        this.sliderNeut.value = String(this.neutDose);
        this.doseNeutVal.textContent = `${this.neutDose} mol`;
      });
    });
    document.querySelectorAll<HTMLButtonElement>('[data-precip-delta]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = Number(btn.dataset.precipDelta || 0);
        this.precipDose = Math.max(5, Math.min(140, this.precipDose + delta));
        this.sliderPrecip.value = String(this.precipDose);
        this.dosePrecipVal.textContent = `${this.precipDose} mol`;
      });
    });

    // Deploy buttons
    this.btnDeployNeut.addEventListener('click', () => {
      if (this.selectedStationId) {
        this.actions.onDeployDose(this.selectedStationId, this.selectedReagent, this.neutDose);
      }
    });
    this.btnDeployPrecip.addEventListener('click', () => {
      if (this.selectedStationId) {
        this.actions.onDeployDose(this.selectedStationId, 'precip', this.precipDose);
      }
    });
    this.btnDeployTurbine.addEventListener('click', () => {
      if (this.selectedStationId) {
        this.actions.onDeployTurbine(this.selectedStationId);
      }
    });
    this.btnDeployDam.addEventListener('click', () => {
      if (this.selectedStationId) {
        this.actions.onDeployDam(this.selectedStationId);
      }
    });
  }

  public setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Audio: OFF' : 'Audio: ON';
  }

  public setActiveTab(tab: 'neutralize' | 'precipitate' | 'units'): void {
    this.activeTab = tab;
    document.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.getElementById('panel-neutralize')?.classList.toggle('hidden', tab !== 'neutralize');
    document.getElementById('panel-precipitate')?.classList.toggle('hidden', tab !== 'precipitate');
    document.getElementById('panel-units')?.classList.toggle('hidden', tab !== 'units');
  }

  private syncReagentButtons(): void {
    this.btnReagentBase.classList.toggle('selected', this.selectedReagent === 'base');
    this.btnReagentAcid.classList.toggle('selected', this.selectedReagent === 'acid');
    this.eqNeutralize.textContent =
      this.selectedReagent === 'base'
        ? 'H⁺(aq) + NaOH(aq) → H₂O(l) + Na⁺(aq) [Ratio 1.0]'
        : '2OH⁻(aq) + H₂SO₄(aq) → 2H₂O(l) + SO₄²⁻ [Ratio 0.5]';
  }

  public setScreen(screen: GameScreen): void {
    this.overlayTitle.classList.toggle('hidden', screen !== 'title');
    this.overlayEnd.classList.toggle('hidden', screen !== 'victory' && screen !== 'gameover');
    this.hudLayer.classList.toggle('hidden', screen !== 'playing');
    if (screen !== 'playing') {
      this.stationDrawer.classList.add('hidden');
    }
  }

  public showEndSummary(
    victory: boolean,
    score: number,
    accuracyPct: number,
    bestScore: number
  ): void {
    this.endKicker.textContent = victory ? 'Watershed Restored' : 'Ecological Emergency';
    this.endTitle.textContent = victory ? 'WATERSHED & DELTA SAVED!' : 'WATERSHED COLLAPSED';
    this.endDesc.textContent = victory
      ? 'Outstanding chemistry command! Every valley station and industrial delta estuary has returned to thriving ecological health.'
      : 'Critical contamination overwhelmed the river watershed. Recalibrate your stoichiometric doses and deploy Filtration Dams early to stop downstream spread.';
    this.endScore.textContent = String(Math.round(score));
    this.endAccuracy.textContent = `${Math.round(accuracyPct)}%`;
    this.endBest.textContent = String(Math.round(bestScore));
  }

  public selectStation(station: StationState | null): void {
    this.selectedStationId = station ? station.id : null;
    this.stationDrawer.classList.toggle('hidden', !station);
    if (!station) return;

    // Auto-select sensible reagent based on station pH
    if (station.params.ph > TARGET_PH_MAX) {
      this.selectedReagent = 'acid';
    } else {
      this.selectedReagent = 'base';
    }
    this.syncReagentButtons();

    // Set slider close to a starting default without giving away exact answer silently
    const reqN = getRequiredNeutralizeDose(station, this.selectedReagent);
    this.neutDose = Math.max(10, Math.min(130, Math.round(reqN > 5 ? reqN * 0.85 : 20)));
    this.sliderNeut.value = String(this.neutDose);
    this.doseNeutVal.textContent = `${this.neutDose} mol`;

    const reqP = getRequiredPrecipDose(station);
    this.precipDose = Math.max(10, Math.min(130, Math.round(reqP > 5 ? reqP * 0.85 : 20)));
    this.sliderPrecip.value = String(this.precipDose);
    this.dosePrecipVal.textContent = `${this.precipDose} mol`;
  }

  public showToast(message: string, tone: 'info' | 'good' | 'warn' | 'danger' = 'info'): void {
    const el = document.createElement('div');
    el.className = `toast-msg ${tone === 'info' ? '' : tone}`;
    el.textContent = message;
    this.toastContainer.appendChild(el);
    while (this.toastContainer.children.length > 2) {
      this.toastContainer.firstElementChild?.remove();
    }
    setTimeout(() => {
      el.remove();
    }, 3600);
  }

  public sync(
    stations: StationState[],
    inventory: SupplyInventory,
    watershedHealth: number,
    score: number,
    heliCountdown: number,
    misplacedCount: number,
    deltaUnlocked: boolean,
    activeRegion: RegionId
  ): void {
    // Top bar stats
    this.healthVal.textContent = `${Math.round(watershedHealth)}%`;
    this.healthFill.style.width = `${Math.max(0, Math.min(100, watershedHealth))}%`;

    const visibleStations = stations.filter((s) => deltaUnlocked || s.region === 'valley');
    const stabilizedCount = visibleStations.filter((s) => s.stabilized).length;
    this.stationsVal.textContent = `${stabilizedCount} / ${visibleStations.length}`;
    this.scoreVal.textContent = String(Math.round(score));

    this.invBase.textContent = String(Math.floor(inventory.base));
    this.invAcid.textContent = String(Math.floor(inventory.acid));
    this.invPrecip.textContent = String(Math.floor(inventory.precip));
    this.invKits.textContent = String(inventory.kits);
    this.heliTimer.textContent = `${Math.max(0, Math.ceil(heliCountdown))}s`;

    // Region switcher
    this.btnRegion.classList.toggle('hidden', !deltaUnlocked);
    if (deltaUnlocked) {
      this.btnRegion.textContent = activeRegion === 'valley' ? 'Go to Delta →' : '← Valley Map';
    }

    // Winch crane button
    this.btnWinch.classList.toggle('hidden', misplacedCount <= 0);
    if (misplacedCount > 0) {
      this.btnWinch.textContent = `Winch Haul (${misplacedCount})`;
    }

    // Quick-select station chips at bottom-left
    const navSig = visibleStations
      .map((s) => `${s.id}:${s.stabilized ? 1 : 0}:${Math.round(s.health / 10)}:${s.id === this.selectedStationId ? 1 : 0}`)
      .join('|');
    if (navSig !== this.lastQuickNavSignature) {
      this.lastQuickNavSignature = navSig;
      this.quickNav.innerHTML = '';
      for (const st of visibleStations) {
        const chip = document.createElement('button');
        chip.className = `st-chip${st.id === this.selectedStationId ? ' selected' : ''}`;
        const dotColor = st.stabilized ? '#34d399' : getHealthBadgeColor(st.health);
        chip.innerHTML = `<span class="dot" style="background:${dotColor}"></span><span>${st.name.split(' ')[0]}</span>`;
        chip.addEventListener('click', () => this.actions.onSelectStation(st.id));
        this.quickNav.appendChild(chip);
      }
    }

    // Update station drawer if open
    if (this.selectedStationId) {
      const st = stations.find((s) => s.id === this.selectedStationId);
      if (st) {
        this.updateDrawer(st, stations, inventory);
      }
    }
  }

  private updateDrawer(st: StationState, all: StationState[], inv: SupplyInventory): void {
    this.drName.textContent = st.stabilized ? `${st.name} ✓` : st.name;
    const downstreamNames = st.downstreamIds
      .map((id) => all.find((s) => s.id === id)?.name.split(' ')[0])
      .filter(Boolean)
      .join(', ');
    this.drMeta.textContent = `Flow: ${st.flowRate} m³/s • Health: ${st.health}%${
      downstreamNames ? ` • → ${downstreamNames}` : ' • Coastal Outlet'
    }`;

    const { ph, doLevel, metals, temp } = st.params;

    // pH card
    this.valPh.textContent = ph.toFixed(1);
    const phOk = ph >= TARGET_PH_MIN && ph <= TARGET_PH_MAX;
    const phDanger = ph < 4.8 || ph > 9.4;
    this.cardPh.className = `param-card ${phOk ? 'ok' : phDanger ? 'danger' : 'warn'}`;
    this.barPh.style.width = `${Math.min(100, (ph / 14) * 100)}%`;
    this.barPh.style.background = phOk ? '#34d399' : phDanger ? '#f87171' : '#fbbf24';

    // DO card
    this.valDo.textContent = `${doLevel.toFixed(1)} mg/L`;
    const doOk = doLevel >= TARGET_DO_MIN;
    const doDanger = doLevel < 4.5;
    this.cardDo.className = `param-card ${doOk ? 'ok' : doDanger ? 'danger' : 'warn'}`;
    this.barDo.style.width = `${Math.min(100, (doLevel / 10) * 100)}%`;
    this.barDo.style.background = doOk ? '#34d399' : doDanger ? '#f87171' : '#fbbf24';

    // Metals card
    this.valMetals.textContent = `${metals.toFixed(1)} ppm`;
    const metOk = metals <= TARGET_METALS_MAX;
    const metDanger = metals > 4.5;
    this.cardMetals.className = `param-card ${metOk ? 'ok' : metDanger ? 'danger' : 'warn'}`;
    this.barMetals.style.width = `${Math.min(100, (metals / 12) * 100)}%`;
    this.barMetals.style.background = metOk ? '#34d399' : metDanger ? '#f87171' : '#fbbf24';

    // Temp card
    this.valTemp.textContent = `${temp.toFixed(1)}°C`;
    const tempOk = temp <= TARGET_TEMP_MAX;
    const tempDanger = temp > 27.5;
    this.cardTemp.className = `param-card ${tempOk ? 'ok' : tempDanger ? 'danger' : 'warn'}`;
    this.barTemp.style.width = `${Math.min(100, ((temp - 14) / 24) * 100)}%`;
    this.barTemp.style.background = tempOk ? '#34d399' : tempDanger ? '#f87171' : '#fbbf24';

    // Stoichiometry helper guides (clear educational calculation!)
    const ratio = this.selectedReagent === 'base' ? 1.0 : 0.5;
    const diff =
      this.selectedReagent === 'base'
        ? Math.max(0, 7.1 - ph)
        : Math.max(0, ph - 7.1);
    const reqNeut = getRequiredNeutralizeDose(st, this.selectedReagent);
    this.guideNeutralize.innerHTML =
      `<strong>Stoich Guide:</strong> Flow (${st.flowRate}) × ΔpH (${diff.toFixed(1)}) × ${ratio} = ` +
      `<strong>${reqNeut} mol</strong>` +
      (ph >= TARGET_PH_MIN && ph <= TARGET_PH_MAX ? ' (pH is in target range!)' : '');

    const reqPrecip = getRequiredPrecipDose(st);
    this.guidePrecip.innerHTML =
      `<strong>Stoich Guide:</strong> Flow (${st.flowRate}) × Metals (${metals.toFixed(1)}) × 0.8 = ` +
      `<strong>${reqPrecip} mol Na₂S</strong>`;

    // Enable/disable deploy buttons by inventory
    const availNeut = this.selectedReagent === 'base' ? inv.base : inv.acid;
    this.btnDeployNeut.disabled = availNeut < this.neutDose;
    this.btnDeployNeut.textContent =
      availNeut < this.neutDose
        ? `NEED ${this.neutDose} MOL (${Math.floor(availNeut)} AVAIL)`
        : `DEPLOY ${this.selectedReagent === 'base' ? 'NaOH' : 'H₂SO₄'} BARGE (${this.neutDose} MOL)`;

    this.btnDeployPrecip.disabled = inv.precip < this.precipDose;
    this.btnDeployPrecip.textContent =
      inv.precip < this.precipDose
        ? `NEED ${this.precipDose} MOL Na₂S (${Math.floor(inv.precip)} AVAIL)`
        : `DEPLOY PRECIPITANT BOAT (${this.precipDose} MOL)`;

    // Units tab
    this.unitAerStatus.textContent = `${st.turbines} / 2`;
    this.btnDeployTurbine.disabled = st.turbines >= 2 || inv.kits < 1;
    this.btnDeployTurbine.textContent =
      st.turbines >= 2 ? 'MAX TURBINES ACTIVE' : 'DEPLOY AERATION TURBINE (1 KIT)';

    this.unitDamStatus.textContent = st.hasDam ? 'INSTALLED' : '0 / 1';
    this.btnDeployDam.disabled = st.hasDam || inv.kits < 1;
    this.btnDeployDam.textContent = st.hasDam ? 'FILTRATION DAM ACTIVE' : 'INSTALL FILTRATION DAM (1 KIT)';
  }
}
