import {
  getSafeThresholds,
  getUpgradeCost,
  UPGRADE_SPECS,
} from './physics';
import { GameScreen, InputState, SubPhysicsState, UpgradeLevels } from './types';

export interface UiCallbacks {
  onStart: () => void;
  onNextDive: () => void;
  onRestart: () => void;
  onOpenShopFromGameOver: () => void;
  onBuyUpgrade: (id: keyof UpgradeLevels) => void;
  onToggleMute: () => void;
}

export class GameUI {
  private hudLayer = document.getElementById('hud-layer')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private shopOverlay = document.getElementById('shop-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private o2Vignette = document.getElementById('o2-vignette')!;
  private dangerBorder = document.getElementById('danger-border')!;
  private alertBanner = document.getElementById('alert-banner')!;

  private hudDepth = document.getElementById('hud-depth')!;
  private hudHull = document.getElementById('hud-hull')!;
  private hullFill = document.getElementById('hull-fill')!;
  private hudO2 = document.getElementById('hud-o2')!;
  private o2Fill = document.getElementById('o2-fill')!;
  private hudBoyleEq = document.getElementById('hud-boyle-eq')!;
  private bladderNeedle = document.getElementById('bladder-needle')!;
  private hudVol = document.getElementById('hud-vol')!;
  private bladderStatus = document.getElementById('bladder-status')!;
  private hudGas = document.getElementById('hud-gas')!;
  private hudCargo = document.getElementById('hud-cargo')!;
  private hudCredits = document.getElementById('hud-credits')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnDiveBadge = document.getElementById('btn-shop-quick') as HTMLButtonElement;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnNextDive = document.getElementById('btn-next-dive') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
  private btnGoShop = document.getElementById('btn-go-shop') as HTMLButtonElement;
  private btnPump = document.getElementById('btn-pump') as HTMLButtonElement;
  private btnVent = document.getElementById('btn-vent') as HTMLButtonElement;
  private touchDpad = document.getElementById('touch-dpad')!;
  private controlsHint = document.getElementById('controls-hint')!;

  private shopBanked = document.getElementById('shop-banked')!;
  private shopCredits = document.getElementById('shop-credits')!;
  private shopBest = document.getElementById('shop-best')!;
  private upgradeGrid = document.getElementById('upgrade-grid')!;

  private goTitle = document.getElementById('go-title')!;
  private goReason = document.getElementById('go-reason')!;
  private goScore = document.getElementById('go-score')!;
  private goHigh = document.getElementById('go-high')!;
  private goDepth = document.getElementById('go-depth')!;
  private goMinerals = document.getElementById('go-minerals')!;

  public touchInput: InputState = {
    left: false,
    right: false,
    up: false,
    down: false,
    pump: false,
    vent: false,
  };

  private callbacks: UiCallbacks;
  private currentScreen: GameScreen = 'title';

  constructor(callbacks: UiCallbacks) {
    this.callbacks = callbacks;
    this.bindControls();
    this.updatePointerMode();
  }

  public setReady(): void {
    this.btnStart.disabled = false;
  }

  public setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }

  private updatePointerMode(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;
    if (isCoarse) {
      this.touchDpad.classList.add('visible');
      this.controlsHint.textContent = 'Use D-Pad to move · Hold Pump / Vent to balance air bladder';
    }
  }

  private bindHoldButton(el: HTMLElement, onChange: (active: boolean) => void): void {
    const down = (e: Event) => {
      e.preventDefault();
      el.classList.add('active');
      onChange(true);
    };
    const up = (e: Event) => {
      e.preventDefault();
      el.classList.remove('active');
      onChange(false);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  }

  private bindControls(): void {
    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    this.btnNextDive.addEventListener('click', () => this.callbacks.onNextDive());
    this.btnRestart.addEventListener('click', () => this.callbacks.onRestart());
    this.btnGoShop.addEventListener('click', () => this.callbacks.onOpenShopFromGameOver());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());

    // Show touch D-pad automatically if user touches anywhere on screen
    window.addEventListener(
      'touchstart',
      () => {
        this.touchDpad.classList.add('visible');
      },
      { passive: true, once: true }
    );

    // Keyboard shortcut on title/shop/gameover screens
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        if (this.currentScreen === 'title' && !this.btnStart.disabled) {
          this.callbacks.onStart();
        } else if (this.currentScreen === 'shop') {
          this.callbacks.onNextDive();
        } else if (this.currentScreen === 'gameover') {
          this.callbacks.onRestart();
        }
      }
    });

    this.bindHoldButton(this.btnPump, (v) => {
      this.touchInput.pump = v;
    });
    this.bindHoldButton(this.btnVent, (v) => {
      this.touchInput.vent = v;
    });

    this.touchDpad.querySelectorAll<HTMLElement>('.pad-btn').forEach((btn) => {
      const dir = btn.dataset.dir as 'left' | 'right' | 'up' | 'down';
      this.bindHoldButton(btn, (v) => {
        this.touchInput[dir] = v;
      });
    });
  }

  public clearTouchInput(): void {
    this.touchInput.left = false;
    this.touchInput.right = false;
    this.touchInput.up = false;
    this.touchInput.down = false;
    this.touchInput.pump = false;
    this.touchInput.vent = false;
  }

  public setScreen(screen: GameScreen): void {
    this.currentScreen = screen;
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.shopOverlay.classList.toggle('hidden', screen !== 'shop');
    this.gameoverOverlay.classList.toggle('hidden', screen !== 'gameover');
    this.hudLayer.classList.toggle('hidden', screen !== 'playing');

    if (screen !== 'playing') {
      this.o2Vignette.style.opacity = '0';
      this.dangerBorder.style.opacity = '0';
      this.alertBanner.classList.add('hidden');
      this.clearTouchInput();
    }
  }

  public updateHud(
    sub: SubPhysicsState,
    upgrades: UpgradeLevels,
    cargoValue: number,
    credits: number,
    round: number,
    nearDock: boolean,
    timeSec: number
  ): void {
    this.hudDepth.textContent = `${sub.depthMeters.toFixed(1)}m · ${sub.pressureAtm.toFixed(1)} atm`;

    const hullPct = Math.max(0, Math.min(100, (sub.hull / sub.maxHull) * 100));
    this.hudHull.textContent = `${Math.ceil(hullPct)}%`;
    this.hullFill.style.width = `${hullPct.toFixed(1)}%`;
    this.hullFill.style.background =
      hullPct > 55
        ? 'linear-gradient(90deg, #27d980, #59ffae)'
        : hullPct > 28
          ? 'linear-gradient(90deg, #ff9900, #ffd147)'
          : 'linear-gradient(90deg, #ff2e44, #ff6b6b)';
    this.hudHull.className = `stat-val ${hullPct > 55 ? 'green' : hullPct > 28 ? 'warn' : 'danger'}`;

    const o2Pct = Math.max(0, Math.min(100, (sub.oxygen / sub.maxOxygen) * 100));
    this.hudO2.textContent = `${Math.ceil(sub.oxygen)}s`;
    this.o2Fill.style.width = `${o2Pct.toFixed(1)}%`;
    this.o2Fill.style.background =
      o2Pct > 35
        ? 'linear-gradient(90deg, #1aa3ff, #4ef2ff)'
        : o2Pct > 18
          ? 'linear-gradient(90deg, #ff9900, #ffd147)'
          : 'linear-gradient(90deg, #ff2e44, #ff6b6b)';
    this.hudO2.className = `stat-val ${o2Pct > 35 ? 'cyan' : o2Pct > 18 ? 'warn' : 'danger'}`;

    // Low-O2 tunnel vision dark blue vignette
    if (o2Pct < 38) {
      const base = (38 - o2Pct) / 38;
      const pulse = o2Pct < 18 ? 0.14 * Math.sin(timeSec * 7.5) : 0;
      this.o2Vignette.style.opacity = `${Math.max(0, Math.min(0.95, base * 0.88 + pulse)).toFixed(2)}`;
    } else {
      this.o2Vignette.style.opacity = '0';
    }

    // Live Boyle's Law equation readout: P1*V1 = P2*V2
    this.hudBoyleEq.textContent = `${sub.refPressure.toFixed(1)}×${Math.round(sub.refVolume)} = ${sub.pressureAtm.toFixed(1)}×${Math.round(sub.volumeLiters)}`;
    this.hudVol.textContent = `Vol: ${Math.round(sub.volumeLiters)} L`;
    this.hudGas.textContent = `n: ${Math.round(sub.gasAmount)} atm·L`;

    // Needle mapped over 0 L .. 190 L
    const needlePct = Math.max(2, Math.min(98, (sub.volumeLiters / 190) * 100));
    this.bladderNeedle.style.left = `${needlePct.toFixed(1)}%`;

    const thresholds = getSafeThresholds(upgrades.hull);
    let statusText = 'NEUTRAL BUOYANCY';
    let statusClass = 'green';
    let alertText = '';
    let alertIsInfo = false;

    if (sub.zone === 'crush') {
      statusText = 'CRUSHING! PUMP AIR';
      statusClass = 'danger';
      alertText = `IMPLOSION RISK (${Math.round(sub.volumeLiters)} L < ${thresholds.crush} L) — HOLD PUMP AIR!`;
    } else if (sub.zone === 'rupture') {
      statusText = 'RUPTURING! VENT AIR';
      statusClass = 'danger';
      alertText = `OVER-EXPANSION (${Math.round(sub.volumeLiters)} L > ${thresholds.rupture} L) — HOLD VENT AIR!`;
    } else if (sub.zone === 'low_warn') {
      statusText = 'LOW VOL · PUMP AIR';
      statusClass = 'warn';
      alertText = 'PRESSURE COMPRESSING BLADDER — PUMP AIR [E]';
    } else if (sub.zone === 'high_warn') {
      statusText = 'HIGH VOL · VENT AIR';
      statusClass = 'warn';
      alertText = 'GAS EXPANDING FAST — VENT AIR [Q]';
    } else if (sub.inThermalPlume) {
      statusText = 'THERMAL UPDRAFT!';
      statusClass = 'warn';
      alertText = 'HOT THERMAL PLUME! VENT AIR AS YOU RISE!';
    } else if (sub.volumeLiters < 90) {
      statusText = 'SINKING (NEG BUOYANCY)';
      statusClass = 'cyan';
    } else if (sub.volumeLiters > 110) {
      statusText = 'RISING (POS BUOYANCY)';
      statusClass = 'cyan';
    }

    if (!alertText && o2Pct < 22) {
      alertText = 'LOW OXYGEN — RETURN TO SURFACE DOCK!';
    } else if (!alertText && nearDock && cargoValue > 0) {
      alertText = 'DOCKING AT RESEARCH VESSEL — BANKING MINERALS!';
      alertIsInfo = true;
    }

    this.bladderStatus.textContent = statusText;
    this.bladderStatus.className = statusClass;

    if (alertText) {
      this.alertBanner.textContent = alertText;
      this.alertBanner.classList.remove('hidden');
      this.alertBanner.classList.toggle('info', alertIsInfo);
    } else {
      this.alertBanner.classList.add('hidden');
    }

    // Danger red border pulse
    if (sub.zone === 'crush' || sub.zone === 'rupture') {
      const pulse = 0.55 + 0.4 * Math.sin(timeSec * 14);
      this.dangerBorder.style.opacity = pulse.toFixed(2);
    } else if (sub.zone === 'low_warn' || sub.zone === 'high_warn') {
      const pulse = 0.22 + 0.16 * Math.sin(timeSec * 9);
      this.dangerBorder.style.opacity = pulse.toFixed(2);
    } else {
      this.dangerBorder.style.opacity = '0';
    }

    // Visual highlight on Pump/Vent buttons when pressed by keyboard too
    this.btnPump.classList.toggle('active', sub.pumping);
    this.btnVent.classList.toggle('active', sub.venting);

    this.hudCargo.textContent = `${cargoValue} ◆`;
    this.hudCredits.textContent = `${credits} cr`;
    this.btnDiveBadge.textContent = `DIVE #${round}`;
  }

  public renderShop(
    bankedThisDive: number,
    credits: number,
    highScore: number,
    upgrades: UpgradeLevels
  ): void {
    this.shopBanked.textContent = `+${bankedThisDive} cr`;
    this.shopCredits.textContent = `${credits} cr`;
    this.shopBest.textContent = `${highScore}`;

    this.upgradeGrid.innerHTML = '';
    for (const spec of UPGRADE_SPECS) {
      const lvl = upgrades[spec.id];
      const maxed = lvl >= spec.maxLevel;
      const cost = getUpgradeCost(spec, lvl);
      const canAfford = !maxed && credits >= cost;

      const card = document.createElement('div');
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div>
          <div class="upgrade-title">
            <span>${spec.name}</span>
            <span style="color:var(--accent-cyan);font-size:12px;">LV ${lvl}/${spec.maxLevel}</span>
          </div>
          <div class="upgrade-desc">${spec.desc}</div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upgrade-buy-btn';
      btn.disabled = !canAfford;
      btn.textContent = maxed ? 'MAXED OUT' : `UPGRADE · ${cost} cr`;
      btn.addEventListener('click', () => this.callbacks.onBuyUpgrade(spec.id));
      card.appendChild(btn);

      this.upgradeGrid.appendChild(card);
    }
  }

  public renderGameOver(
    reason: 'oxygen' | 'crush' | 'rupture',
    score: number,
    highScore: number,
    maxDepth: number,
    mineralsCollected: number
  ): void {
    if (reason === 'oxygen') {
      this.goTitle.textContent = 'OXYGEN DEPLETED';
      this.goReason.textContent =
        'Your rebreather ran dry before reaching the surface vessel. Upgrade O₂ tanks or dock earlier!';
    } else if (reason === 'crush') {
      this.goTitle.textContent = 'HULL IMPLODED';
      this.goReason.textContent =
        'Hydrostatic pressure crushed the air bladder (P↑ → V↓). Pump more air as you descend!';
    } else {
      this.goTitle.textContent = 'BLADDER RUPTURED';
      this.goReason.textContent =
        'Rapid ascent caused trapped gas to over-expand (P↓ → V↑). Vent air in controlled stages!';
    }

    this.goScore.textContent = `${score}`;
    this.goHigh.textContent = `${highScore}`;
    this.goDepth.textContent = `${Math.round(maxDepth)}m`;
    this.goMinerals.textContent = `${mineralsCollected}`;
  }
}
