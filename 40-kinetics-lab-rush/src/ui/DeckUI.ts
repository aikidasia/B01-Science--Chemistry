import { UPGRADES, getUpgradeCost } from '../config';
import { bus } from '../systems/EventBus';
import { ScreenState, TelemetrySnapshot } from '../types';

export class DeckUI {
  private root: HTMLElement;
  private topBar!: HTMLElement;
  private deckBar!: HTMLElement;
  private overlay!: HTMLElement;

  // Top bar elements
  private roundBadge!: HTMLElement;
  private yieldText!: HTMLElement;
  private yieldFill!: HTMLElement;
  private timerVal!: HTMLElement;
  private heatText!: HTMLElement;
  private heatFill!: HTMLElement;
  private boostBadge!: HTMLElement;
  private creditsVal!: HTMLElement;
  private muteBtn!: HTMLButtonElement;
  private pauseBtn!: HTMLButtonElement;

  // Deck controls
  private tempSlider!: HTMLInputElement;
  private tempReadout!: HTMLElement;
  private concSlider!: HTMLInputElement;
  private concReadout!: HTMLElement;
  private catSlider!: HTMLInputElement;
  private catReadout!: HTMLElement;
  private eaKeFill!: HTMLElement;
  private eaMarker!: HTMLElement;
  private eaStatus!: HTMLElement;
  private crushBtn!: HTMLButtonElement;
  private crushSub!: HTMLElement;
  private zapBtn!: HTMLButtonElement;
  private zapSub!: HTMLElement;

  private lastScreen: ScreenState | null = null;
  private lastPaused = false;
  private lastSnap: TelemetrySnapshot | null = null;
  private isCoarse = false;

  constructor(root: HTMLElement) {
    this.root = root;
    this.isCoarse =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches;
    this.buildDom();
    bus.on('telemetry', this.onTelemetry);
  }

  private buildDom(): void {
    this.root.innerHTML = `
      <div id="hud-top" class="interactive hidden">
        <div class="hud-group">
          <div class="hud-pill">
            <span class="hud-label" id="hud-round-label">ROUND 1/5</span>
            <span class="hud-val cyan" id="hud-round-name">Catalytic Ignition</span>
          </div>
          <div class="meter-wrap">
            <div class="meter-head">
              <span class="hud-label">YIELD</span>
              <span class="hud-val" id="hud-yield-text">0 / 18</span>
            </div>
            <div class="meter-track"><div class="meter-fill yield" id="hud-yield-fill"></div></div>
          </div>
          <div class="hud-pill">
            <span class="hud-label">DEADLINE</span>
            <span class="hud-val amber" id="hud-timer">45.0s</span>
          </div>
          <div class="meter-wrap">
            <div class="meter-head">
              <span class="hud-label">HEAT / PRESSURE</span>
              <span class="hud-val" id="hud-heat-text">14%</span>
            </div>
            <div class="meter-track"><div class="meter-fill heat" id="hud-heat-fill"></div></div>
          </div>
        </div>
        <div class="hud-group">
          <div id="boost-badge">2.0x BOOST</div>
          <div class="hud-pill">
            <span class="hud-label">CREDITS</span>
            <span class="hud-val cyan" id="hud-credits">0 CR</span>
          </div>
          <button class="icon-btn" id="btn-mute" title="Toggle Audio">SFX ON</button>
          <button class="icon-btn" id="btn-pause" title="Pause">II</button>
        </div>
      </div>

      <div id="hud-deck" class="interactive hidden">
        <div class="dial-box">
          <div class="dial-header">
            <span class="dial-title">TEMP</span>
            <span class="dial-readout temp" id="val-temp">480 K</span>
          </div>
          <input type="range" min="0" max="100" value="46" class="deck-slider temp-slider" id="slider-temp" aria-label="Temperature" />
        </div>

        <div class="dial-box">
          <div class="dial-header">
            <span class="dial-title">CONC</span>
            <span class="dial-readout conc" id="val-conc">55%</span>
          </div>
          <input type="range" min="15" max="100" value="55" class="deck-slider conc-slider" id="slider-conc" aria-label="Concentration" />
        </div>

        <div class="dial-box">
          <div class="dial-header">
            <span class="dial-title">CATALYST</span>
            <span class="dial-readout cat" id="val-cat">30%</span>
          </div>
          <input type="range" min="0" max="100" value="30" class="deck-slider" id="slider-cat" aria-label="Catalyst Bed" />
        </div>

        <div class="ea-widget">
          <div class="dial-header">
            <span class="dial-title">ENERGY vs Ea</span>
            <span class="dial-readout" id="val-ea-status">REACTING</span>
          </div>
          <div class="ea-bar-track">
            <div class="ea-ke-fill" id="ea-ke-fill"></div>
            <div class="ea-threshold-marker" id="ea-marker"></div>
          </div>
          <div class="ea-sub">
            <span>AVG KE</span>
            <span>Ea BARRIER</span>
          </div>
        </div>

        <button class="action-btn" id="btn-crush">
          <span>CRUSH</span>
          <span class="btn-sub" id="sub-crush">3 CHUNKS</span>
        </button>

        <button class="action-btn zap-btn" id="btn-zap">
          <span>ZAP</span>
          <span class="btn-sub" id="sub-zap">CLEAR</span>
        </button>
      </div>

      <div id="modal-overlay" class="overlay-screen"></div>
    `;

    this.topBar = this.root.querySelector('#hud-top')!;
    this.deckBar = this.root.querySelector('#hud-deck')!;
    this.overlay = this.root.querySelector('#modal-overlay')!;

    this.roundBadge = this.root.querySelector('#hud-round-name')!;
    this.yieldText = this.root.querySelector('#hud-yield-text')!;
    this.yieldFill = this.root.querySelector('#hud-yield-fill')!;
    this.timerVal = this.root.querySelector('#hud-timer')!;
    this.heatText = this.root.querySelector('#hud-heat-text')!;
    this.heatFill = this.root.querySelector('#hud-heat-fill')!;
    this.boostBadge = this.root.querySelector('#boost-badge')!;
    this.creditsVal = this.root.querySelector('#hud-credits')!;
    this.muteBtn = this.root.querySelector('#btn-mute')!;
    this.pauseBtn = this.root.querySelector('#btn-pause')!;

    this.tempSlider = this.root.querySelector('#slider-temp')!;
    this.tempReadout = this.root.querySelector('#val-temp')!;
    this.concSlider = this.root.querySelector('#slider-conc')!;
    this.concReadout = this.root.querySelector('#val-conc')!;
    this.catSlider = this.root.querySelector('#slider-cat')!;
    this.catReadout = this.root.querySelector('#val-cat')!;
    this.eaKeFill = this.root.querySelector('#ea-ke-fill')!;
    this.eaMarker = this.root.querySelector('#ea-marker')!;
    this.eaStatus = this.root.querySelector('#val-ea-status')!;
    this.crushBtn = this.root.querySelector('#btn-crush')!;
    this.crushSub = this.root.querySelector('#sub-crush')!;
    this.zapBtn = this.root.querySelector('#btn-zap')!;
    this.zapSub = this.root.querySelector('#sub-zap')!;

    this.tempSlider.addEventListener('input', () => {
      bus.emit('ui:controls', { temperature: Number(this.tempSlider.value) });
    });
    this.concSlider.addEventListener('input', () => {
      bus.emit('ui:controls', { concentration: Number(this.concSlider.value) });
    });
    this.catSlider.addEventListener('input', () => {
      bus.emit('ui:controls', { catalyst: Number(this.catSlider.value) });
    });
    this.crushBtn.addEventListener('click', () => bus.emit('ui:crush'));
    this.zapBtn.addEventListener('click', () => bus.emit('ui:zap'));
    this.muteBtn.addEventListener('click', () => bus.emit('ui:toggleMute'));
    this.pauseBtn.addEventListener('click', () => bus.emit('ui:togglePause'));
  }

  private onTelemetry = (snap: TelemetrySnapshot): void => {
    this.lastSnap = snap;

    const showHud = snap.screen === 'playing';
    this.topBar.classList.toggle('hidden', !showHud);
    this.deckBar.classList.toggle('hidden', !showHud);

    // Update top HUD values
    const roundLabel = this.root.querySelector('#hud-round-label');
    if (roundLabel) roundLabel.textContent = `ROUND ${snap.round}/${snap.totalRounds}`;
    this.roundBadge.textContent = snap.roundName;

    this.yieldText.textContent = `${snap.yieldCount} / ${snap.targetYield}`;
    const yieldPct = Math.min(100, (snap.yieldCount / Math.max(1, snap.targetYield)) * 100);
    this.yieldFill.style.width = `${yieldPct.toFixed(1)}%`;

    this.timerVal.textContent = `${snap.timeLeft.toFixed(1)}s`;
    this.timerVal.className = `hud-val ${snap.timeLeft <= 10 ? 'danger' : 'amber'}`;

    const heatInt = Math.round(snap.heat);
    this.heatText.textContent = `${heatInt}%`;
    this.heatText.className = `hud-val ${heatInt >= 75 ? 'danger' : heatInt >= 52 ? 'amber' : 'cyan'}`;
    this.heatFill.style.width = `${Math.min(100, snap.heat).toFixed(1)}%`;

    if (snap.multiplier > 1) {
      this.boostBadge.classList.add('active');
      this.boostBadge.textContent = `2.0x BOOST ${snap.multiplierTimeLeft.toFixed(1)}s`;
    } else {
      this.boostBadge.classList.remove('active');
    }

    this.creditsVal.textContent = `${snap.credits} CR`;
    this.muteBtn.textContent = snap.muted ? 'MUTED' : 'AUDIO';
    this.pauseBtn.textContent = snap.paused ? 'PLAY' : 'II';

    // Update deck readouts & sliders (don't fight active pointer drag)
    const kelvin = Math.round(200 + snap.controls.temperature * 6);
    this.tempReadout.textContent = `${kelvin} K`;
    if (document.activeElement !== this.tempSlider) {
      this.tempSlider.value = String(Math.round(snap.controls.temperature));
    }

    this.concReadout.textContent = `${Math.round(snap.controls.concentration)}%`;
    if (document.activeElement !== this.concSlider) {
      this.concSlider.value = String(Math.round(snap.controls.concentration));
    }

    this.catReadout.textContent = `${Math.round(snap.controls.catalyst)}%`;
    if (document.activeElement !== this.catSlider) {
      this.catSlider.value = String(Math.round(snap.controls.catalyst));
    }

    // Ea Barrier meter
    this.eaKeFill.style.width = `${Math.min(100, snap.avgKE).toFixed(1)}%`;
    this.eaMarker.style.left = `${Math.min(96, Math.max(4, snap.eaThreshold)).toFixed(1)}%`;
    const overEa = snap.avgKE >= snap.eaThreshold;
    this.eaKeFill.classList.toggle('over', overEa);
    this.eaStatus.textContent = overEa ? 'ACTIVE' : 'LOW E';
    this.eaStatus.style.color = overEa ? '#39ff9c' : '#ffaa2b';

    // Crush & Zap buttons
    this.crushSub.textContent = `${snap.solidChunksCount} CHUNKS`;
    this.zapBtn.classList.toggle('armed', snap.impuritiesCount > 0);
    this.zapSub.textContent =
      snap.impuritiesCount > 0 ? `${snap.impuritiesCount} ROGUE` : 'CLEAR';

    // Render modal overlays when screen or pause state changes (or upgrade credits change)
    if (
      snap.screen !== this.lastScreen ||
      snap.paused !== this.lastPaused ||
      snap.screen === 'upgrade'
    ) {
      this.lastScreen = snap.screen;
      this.lastPaused = snap.paused;
      this.renderOverlay(snap);
    }
  };

  private renderOverlay(snap: TelemetrySnapshot): void {
    if (snap.screen === 'playing' && !snap.paused) {
      this.overlay.classList.add('hidden');
      return;
    }

    this.overlay.classList.remove('hidden');

    if (snap.screen === 'title') {
      const hint = this.isCoarse
        ? 'Drag dials, tap CRUSH, and tap glowing lime impurities directly to zap.'
        : 'Adjust dials, press SPACE to crush solids, and click impurities (or press Z) to zap.';

      this.overlay.innerHTML = `
        <div class="deck-modal">
          <div class="title-kicker">Observation Deck · Particle Kinetics Optimizer</div>
          <h1 class="game-title">Kinetics Lab Rush</h1>
          <p class="subtitle">
            Hit exact production deadlines by tuning <strong>Temperature</strong>,
            <strong>Concentration</strong>, <strong>Surface Area</strong>, and
            <strong>Catalyst Beds</strong> — without triggering a thermal runaway explosion.
          </p>
          <div class="cue-grid">
            <div class="cue-card c1">
              <h4>1. Energy &amp; Angle</h4>
              <p>Molecules react only when impact speed clears the <strong>Ea</strong> barrier with aligned faces.</p>
            </div>
            <div class="cue-card c2">
              <h4>2. Crush &amp; Catalyze</h4>
              <p>Crush amber solids into powder for surface area. Raise Catalyst Bed to lower <strong>Ea</strong> safely.</p>
            </div>
            <div class="cue-card c3">
              <h4>3. Zap Impurities</h4>
              <p>Clear spiky lime contaminants to trigger a <strong>2.0x Cyan Spark Shower</strong> boost!</p>
            </div>
          </div>
          <button class="primary-cta" id="btn-start-game">Start Lab Shift</button>
          <div class="control-hint">${hint}</div>
        </div>
      `;

      this.overlay.querySelector('#btn-start-game')?.addEventListener('click', () => {
        bus.emit('ui:start');
      });
      return;
    }

    if (snap.screen === 'playing' && snap.paused) {
      this.overlay.innerHTML = `
        <div class="deck-modal" style="max-width: 460px;">
          <div class="title-kicker">Chamber Stasis</div>
          <h2 class="game-title" style="font-size: 32px;">Paused</h2>
          <p class="subtitle">Reaction chamber locked in stasis. Adjust your strategy and resume when ready.</p>
          <div class="btn-row">
            <button class="primary-cta" id="btn-resume">Resume</button>
            <button class="secondary-cta" id="btn-restart-round">Retry Round</button>
          </div>
        </div>
      `;
      this.overlay.querySelector('#btn-resume')?.addEventListener('click', () => {
        bus.emit('ui:togglePause');
      });
      this.overlay.querySelector('#btn-restart-round')?.addEventListener('click', () => {
        bus.emit('ui:retry');
      });
      return;
    }

    if (snap.screen === 'upgrade') {
      const cardsHtml = UPGRADES.map((u) => {
        const lvl = snap.upgrades[u.id];
        const maxed = lvl >= u.maxLevel;
        const cost = getUpgradeCost(u, lvl);
        const canAfford = !maxed && snap.credits >= cost;
        const pips = Array.from({ length: u.maxLevel }, (_, idx) =>
          `<span class="pip ${idx < lvl ? 'filled' : ''}"></span>`
        ).join('');
        return `
          <div class="upgrade-card">
            <div>
              <div class="upgrade-top">
                <span class="upgrade-name">${u.name}</span>
                <div class="pips">${pips}</div>
              </div>
              <p class="upgrade-desc">${u.desc}</p>
            </div>
            <button class="buy-btn" data-upgrade="${u.id}" ${canAfford ? '' : 'disabled'}>
              ${maxed ? 'MAXED' : `INSTALL · ${cost} CR`}
            </button>
          </div>
        `;
      }).join('');

      this.overlay.innerHTML = `
        <div class="deck-modal">
          <div class="title-kicker">Round ${snap.round} Complete · ${snap.roundName}</div>
          <h2 class="game-title" style="font-size: 34px;">Observation Deck Upgrades</h2>
          <div class="summary-strip">
            <div class="summary-stat">
              <div class="hud-label">YIELD HIT</div>
              <div class="hud-val cyan">${snap.yieldCount} UNITS</div>
            </div>
            <div class="summary-stat">
              <div class="hud-label">ROUND BONUS</div>
              <div class="hud-val lime">+${snap.lastRoundBonus} CR</div>
            </div>
            <div class="summary-stat">
              <div class="hud-label">AVAILABLE</div>
              <div class="hud-val amber">${snap.credits} CR</div>
            </div>
          </div>
          <div class="upgrade-grid">${cardsHtml}</div>
          <button class="primary-cta" id="btn-next-round">Launch Round ${snap.round + 1}</button>
        </div>
      `;

      this.overlay.querySelectorAll<HTMLButtonElement>('[data-upgrade]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.upgrade as any;
          bus.emit('ui:buy', id);
        });
      });
      this.overlay.querySelector('#btn-next-round')?.addEventListener('click', () => {
        bus.emit('ui:nextRound');
      });
      return;
    }

    if (snap.screen === 'gameover') {
      const isExplosion = snap.failReason === 'explosion';
      const title = isExplosion ? 'Runaway Explosion!' : 'Deadline Missed!';
      const desc = isExplosion
        ? 'Chamber heat hit 100% critical pressure! Lower Temperature or boost your Catalyst Bed to react safely at lower heat.'
        : `Produced ${snap.yieldCount} of ${snap.targetYield} units before the deadline. Crush solid chunks and zap impurities for 2.0x bursts!`;

      this.overlay.innerHTML = `
        <div class="deck-modal" style="max-width: 560px; border-color: rgba(255,51,85,0.65);">
          <div class="title-kicker" style="border-color: rgba(255,51,85,0.6); color: #ff8aa0;">
            ${isExplosion ? 'CRITICAL OVERPRESSURE' : 'PRODUCTION SHORTFALL'}
          </div>
          <h2 class="game-title" style="font-size: 36px;">${title}</h2>
          <p class="subtitle">${desc}</p>
          <div class="summary-strip">
            <div class="summary-stat">
              <div class="hud-label">SCORE</div>
              <div class="hud-val cyan">${snap.score}</div>
            </div>
            <div class="summary-stat">
              <div class="hud-label">EFFECTIVE HITS</div>
              <div class="hud-val lime">${snap.effectiveCollisions}</div>
            </div>
            <div class="summary-stat">
              <div class="hud-label">IMPURITIES ZAPPED</div>
              <div class="hud-val amber">${snap.impuritiesZapped}</div>
            </div>
          </div>
          <div class="btn-row">
            <button class="primary-cta" id="btn-retry-round">Retry Round ${snap.round}</button>
            <button class="secondary-cta" id="btn-new-shift">New Shift</button>
          </div>
        </div>
      `;

      this.overlay.querySelector('#btn-retry-round')?.addEventListener('click', () => {
        bus.emit('ui:retry');
      });
      this.overlay.querySelector('#btn-new-shift')?.addEventListener('click', () => {
        bus.emit('ui:newShift');
      });
      return;
    }

    if (snap.screen === 'victory') {
      this.overlay.innerHTML = `
        <div class="deck-modal" style="max-width: 580px;">
          <div class="title-kicker">All 5 Production Deadlines Met</div>
          <h2 class="game-title" style="font-size: 38px;">Master Kinetics Engineer!</h2>
          <p class="subtitle">
            You mastered collision theory, activation energy barriers, surface area optimization, and thermal containment.
          </p>
          <div class="summary-strip">
            <div class="summary-stat">
              <div class="hud-label">FINAL SCORE</div>
              <div class="hud-val cyan">${snap.score}</div>
            </div>
            <div class="summary-stat">
              <div class="hud-label">EFFECTIVE HITS</div>
              <div class="hud-val lime">${snap.effectiveCollisions}</div>
            </div>
            <div class="summary-stat">
              <div class="hud-label">CREDITS LEFT</div>
              <div class="hud-val amber">${snap.credits} CR</div>
            </div>
          </div>
          <button class="primary-cta" id="btn-play-again">Run New Shift</button>
        </div>
      `;
      this.overlay.querySelector('#btn-play-again')?.addEventListener('click', () => {
        bus.emit('ui:newShift');
      });
    }
  }
}
