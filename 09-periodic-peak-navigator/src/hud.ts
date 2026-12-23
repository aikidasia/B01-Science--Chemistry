import { getTrendDisplayValue, getTrendLabel, getTrendRuleHint, SECTORS } from './periodicData.js';
import { isCoarsePointer } from './platform.js';
import type { ElementData, GameSnapshot, ScreenState } from './types.js';

export interface HudCallbacks {
  onStart: (sectorIndex: number) => void;
  onNextSector: () => void;
  onReplaySector: () => void;
  onReturnTitle: () => void;
  onShieldBurst: () => void;
  onToggleMute: () => void;
  onToggleHelp: (open: boolean) => void;
}

export class HudController {
  private hudTop = document.getElementById('hud-top') as HTMLElement;
  private hudBottom = document.getElementById('hud-bottom') as HTMLElement;
  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private clearOverlay = document.getElementById('clear-overlay') as HTMLElement;
  private gameoverOverlay = document.getElementById('gameover-overlay') as HTMLElement;
  private helpOverlay = document.getElementById('help-overlay') as HTMLElement;

  private hudSector = document.getElementById('hud-sector') as HTMLElement;
  private hudMissionTitle = document.getElementById('hud-mission-title') as HTMLElement;
  private hudMissionRule = document.getElementById('hud-mission-rule') as HTMLElement;
  private hudCrystals = document.getElementById('hud-crystals') as HTMLElement;
  private hudScore = document.getElementById('hud-score') as HTMLElement;

  private hudElZ = document.getElementById('hud-el-z') as HTMLElement;
  private hudElSym = document.getElementById('hud-el-sym') as HTMLElement;
  private hudElName = document.getElementById('hud-el-name') as HTMLElement;
  private hudElVal = document.getElementById('hud-el-val') as HTMLElement;
  private hudElSpec = document.getElementById('hud-el-spec') as HTMLElement;

  private hudShieldPct = document.getElementById('hud-shield-pct') as HTMLElement;
  private hudShieldFill = document.getElementById('hud-shield-fill') as HTMLElement;
  private burstBtn = document.getElementById('shield-burst-btn') as HTMLButtonElement;
  private burstLabel = document.getElementById('burst-label') as HTMLElement;
  private burstSub = document.getElementById('burst-sub') as HTMLElement;

  private feedbackToast = document.getElementById('feedback-toast') as HTMLElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnHelp = document.getElementById('btn-help') as HTMLButtonElement;
  private btnCloseHelp = document.getElementById('btn-close-help') as HTMLButtonElement;
  private btnNextSector = document.getElementById('btn-next-sector') as HTMLButtonElement;
  private btnReplaySector = document.getElementById('btn-replay-sector') as HTMLButtonElement;
  private btnRetry = document.getElementById('btn-retry') as HTMLButtonElement;
  private btnMenu = document.getElementById('btn-menu') as HTMLButtonElement;
  private sectorPillsContainer = document.getElementById('sector-pills') as HTMLElement;
  private titleControlsHint = document.getElementById('title-controls-hint') as HTMLElement;

  private clearKicker = document.getElementById('clear-kicker') as HTMLElement;
  private clearTitle = document.getElementById('clear-title') as HTMLElement;
  private clearTakeaway = document.getElementById('clear-takeaway') as HTMLElement;
  private clearScore = document.getElementById('clear-score') as HTMLElement;
  private clearAcc = document.getElementById('clear-acc') as HTMLElement;
  private clearBest = document.getElementById('clear-best') as HTMLElement;

  private goScore = document.getElementById('go-score') as HTMLElement;
  private goCrystals = document.getElementById('go-crystals') as HTMLElement;
  private goBest = document.getElementById('go-best') as HTMLElement;

  private selectedSector = 0;
  private toastTimeout: number | null = null;
  private isReady = false;
  private callbacks: HudCallbacks;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.buildSectorPills();
    this.updatePointerCopy();
    this.bindEvents();
  }

  private updatePointerCopy(): void {
    if (isCoarsePointer()) {
      this.titleControlsHint.innerHTML =
        '<span><strong>Tap Tile / Swipe</strong> Move Rover</span><span><strong>Shield Button</strong> Block Drain</span>';
    }
  }

  private buildSectorPills(): void {
    this.sectorPillsContainer.innerHTML = '';
    SECTORS.forEach((sec, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sector-pill${idx === this.selectedSector ? ' selected' : ''}`;
      btn.textContent = sec.shortLabel;
      btn.addEventListener('click', () => {
        this.selectedSector = idx;
        this.refreshSectorPills();
      });
      this.sectorPillsContainer.appendChild(btn);
    });
  }

  private refreshSectorPills(): void {
    const children = Array.from(this.sectorPillsContainer.children);
    children.forEach((el, idx) => {
      el.classList.toggle('selected', idx === this.selectedSector);
    });
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      if (!this.isReady) return;
      this.callbacks.onStart(this.selectedSector);
    });

    this.burstBtn.addEventListener('click', () => {
      this.callbacks.onShieldBurst();
    });

    this.btnMute.addEventListener('click', () => {
      this.callbacks.onToggleMute();
    });

    this.btnHelp.addEventListener('click', () => {
      this.helpOverlay.classList.remove('hud-hidden');
      this.callbacks.onToggleHelp(true);
    });

    this.btnCloseHelp.addEventListener('click', () => {
      this.helpOverlay.classList.add('hud-hidden');
      this.callbacks.onToggleHelp(false);
    });

    this.btnNextSector.addEventListener('click', () => {
      this.callbacks.onNextSector();
    });

    this.btnReplaySector.addEventListener('click', () => {
      this.callbacks.onReplaySector();
    });

    this.btnRetry.addEventListener('click', () => {
      this.callbacks.onReplaySector();
    });

    this.btnMenu.addEventListener('click', () => {
      this.callbacks.onReturnTitle();
    });
  }

  public setReady(): void {
    this.isReady = true;
    this.btnStart.setAttribute('data-gate', 'ready');
    this.btnStart.textContent = 'LAUNCH ROVER';
  }

  public setMuteVisual(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  public setScreen(screen: ScreenState): void {
    const playing = screen === 'playing';
    this.hudTop.classList.toggle('hud-hidden', !playing);
    this.hudBottom.classList.toggle('hud-hidden', !playing);
    this.titleOverlay.classList.toggle('hud-hidden', screen !== 'title');
    this.clearOverlay.classList.toggle('hud-hidden', screen !== 'sector_clear');
    this.gameoverOverlay.classList.toggle('hud-hidden', screen !== 'gameover');
    if (screen !== 'playing') {
      this.helpOverlay.classList.add('hud-hidden');
    }
  }

  public updateHud(state: GameSnapshot, element: ElementData): void {
    const arrow = state.direction === 'ascend' ? '↑' : '↓';
    const verb = state.direction === 'ascend' ? 'CLIMB' : 'DESCEND';
    this.hudSector.textContent = `SECTOR ${state.sectorIndex + 1}/${SECTORS.length}`;
    this.hudMissionTitle.textContent = `${verb} ${getTrendLabel(state.trend)} ${arrow}`;
    this.hudMissionRule.textContent = getTrendRuleHint(state.trend, state.direction);
    this.hudCrystals.textContent = `◆ ${state.crystalsCollected} / ${state.crystalsTotal}`;
    this.hudScore.textContent = `${state.score}`;

    this.hudElZ.textContent = `${element.z}`;
    this.hudElSym.textContent = element.symbol;
    this.hudElName.textContent = `${element.name}`;
    const trendPrefix =
      state.trend === 'ionization' ? 'IE' : state.trend === 'radius' ? 'Radius' : 'EN';
    this.hudElVal.textContent = `${trendPrefix}: ${getTrendDisplayValue(element, state.trend)}`;
    this.hudElSpec.textContent =
      state.spectrometerLevel === 0
        ? 'SPECTROMETER Mk.0'
        : state.spectrometerLevel === 1
          ? 'SPECTROMETER Mk.I • ARROWS'
          : 'SPECTROMETER Mk.II • FULL SCAN';

    const pct = Math.max(0, Math.min(100, Math.round((state.shield / state.maxShield) * 100)));
    this.hudShieldPct.textContent = `${pct}%`;
    this.hudShieldFill.style.width = `${pct}%`;
    if (pct <= 30) {
      this.hudShieldFill.style.background = 'linear-gradient(90deg, #ff4b5c, #ff8f3f)';
    } else if (state.shieldBurstActive) {
      this.hudShieldFill.style.background = 'linear-gradient(90deg, #ffbf3c, #fff199)';
    } else {
      this.hudShieldFill.style.background = 'linear-gradient(90deg, #27c8ff, #38e89e)';
    }

    const touch = isCoarsePointer();
    if (state.shieldBurstActive) {
      this.burstBtn.className = 'active';
      this.burstLabel.textContent = 'SHIELD ACTIVE';
      this.burstSub.textContent = `${state.shieldBurstRemaining.toFixed(1)}s IMMUNE`;
    } else if (state.shieldBurstCooldown > 0.05) {
      this.burstBtn.className = 'cooldown';
      this.burstLabel.textContent = 'RECHARGING';
      this.burstSub.textContent = `${Math.ceil(state.shieldBurstCooldown)}s`;
    } else {
      this.burstBtn.className = 'ready';
      this.burstLabel.textContent = 'SHIELD BURST';
      this.burstSub.textContent = touch ? 'TAP READY' : '[SPACE] READY';
    }
  }

  public showToast(message: string, tone: 'good' | 'bad' | 'info' = 'info'): void {
    this.feedbackToast.textContent = message;
    this.feedbackToast.className = `hud-plate show ${tone}`;
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.feedbackToast.classList.remove('show');
    }, 2200);
  }

  public showSectorClear(
    sectorIndex: number,
    score: number,
    accuracyPct: number,
    bestScore: number,
    takeaway: string
  ): void {
    const isFinal = sectorIndex >= SECTORS.length - 1;
    this.clearKicker.textContent = isFinal ? 'EXPEDITION COMPLETE' : `SECTOR ${sectorIndex + 1} CLEARED`;
    this.clearTitle.textContent = isFinal ? 'MASTER NAVIGATOR' : SECTORS[sectorIndex].name.toUpperCase();
    this.clearTakeaway.textContent = takeaway;
    this.clearScore.textContent = `${score}`;
    this.clearAcc.textContent = `${accuracyPct}%`;
    this.clearBest.textContent = `${bestScore}`;
    this.btnNextSector.textContent = isFinal ? 'PLAY AGAIN' : 'NEXT SECTOR';
    this.setScreen('sector_clear');
  }

  public showGameOver(score: number, crystalsCollected: number, crystalsTotal: number, bestScore: number): void {
    this.goScore.textContent = `${score}`;
    this.goCrystals.textContent = `${crystalsCollected}/${crystalsTotal}`;
    this.goBest.textContent = `${bestScore}`;
    this.setScreen('gameover');
  }
}
