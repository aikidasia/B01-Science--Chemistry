import { LEVELS } from '../data/levels';
import { BUILDABLE_ORDER, LIQUIDS, MATERIALS } from '../data/materials';
import { BargeStats, GamePhase, LevelDef, MedalTier, ToolId } from '../types';

export interface HudCallbacks {
  onStartGame: () => void;
  onSelectTool: (tool: ToolId) => void;
  onLaunchOrReset: () => void;
  onClearHull: () => void;
  onToggleMute: () => void;
  onSelectLevel: (levelId: number) => void;
  onNextLevel: () => void;
  onThrottleChange: (dir: number) => void;
}

export class HudController {
  private callbacks: HudCallbacks;
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start-game')!;
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private harborTip = document.getElementById('harbor-tip')!;

  private elLevelName = document.getElementById('hud-level-name')!;
  private elCost = document.getElementById('hud-cost')!;
  private elGoldCap = document.getElementById('hud-gold-cap')!;
  private elLiquidLabel = document.getElementById('hud-liquid-label')!;
  private elMass = document.getElementById('hud-mass')!;
  private elVol = document.getElementById('hud-vol')!;
  private elDensity = document.getElementById('hud-density')!;
  private elGaugeFill = document.getElementById('hud-gauge-fill')!;
  private elLiquidMarker = document.getElementById('hud-liquid-marker')!;
  private elBuoyStatus = document.getElementById('hud-buoy-status')!;
  private elPlimsoll = document.getElementById('hud-plimsoll')!;

  private btnLevels = document.getElementById('btn-levels')!;
  private btnClear = document.getElementById('btn-clear')!;
  private btnMute = document.getElementById('btn-mute')!;
  private btnLaunch = document.getElementById('btn-launch')!;

  private paletteBar = document.getElementById('build-palette')!;
  private sailControls = document.getElementById('sail-controls')!;
  private btnAstern = document.getElementById('btn-astern')!;
  private btnAhead = document.getElementById('btn-ahead')!;

  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalCard = document.getElementById('modal-card')!;

  private toolButtons = new Map<ToolId, HTMLButtonElement>();
  private currentMedals: Record<number, MedalTier> = {};
  private currentLevelId = 1;
  private isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.buildPaletteButtons();
    this.bindEvents();
  }

  private buildPaletteButtons(): void {
    this.paletteBar.innerHTML = '';
    this.toolButtons.clear();

    for (const matId of BUILDABLE_ORDER) {
      const mat = MATERIALS[matId];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mat-btn';
      btn.dataset.tool = matId;
      btn.title = mat.description;
      btn.innerHTML = `
        <img class="mat-icon" src="assets/sprites/${mat.textureKey}.png" alt="${mat.shortName}" />
        <div class="mat-info">
          <span class="mat-name">${mat.shortName}</span>
          <span class="mat-stat">${mat.mass.toFixed(2)} g/cm³ · $${mat.cost}</span>
        </div>
      `;
      btn.addEventListener('click', () => this.callbacks.onSelectTool(matId));
      this.paletteBar.appendChild(btn);
      this.toolButtons.set(matId, btn);
    }

    // Erase tool button
    const eraseBtn = document.createElement('button');
    eraseBtn.type = 'button';
    eraseBtn.className = 'mat-btn';
    eraseBtn.dataset.tool = 'erase';
    eraseBtn.title = 'Remove hull blocks (or Right-Click)';
    eraseBtn.innerHTML = `
      <div class="mat-info">
        <span class="mat-name" style="color:#b53528;">Erase</span>
        <span class="mat-stat">${this.isCoarsePointer ? 'Tap block' : 'Right-Click'}</span>
      </div>
    `;
    eraseBtn.addEventListener('click', () => this.callbacks.onSelectTool('erase'));
    this.paletteBar.appendChild(eraseBtn);
    this.toolButtons.set('erase', eraseBtn);
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.callbacks.onStartGame());
    this.btnLaunch.addEventListener('click', () => this.callbacks.onLaunchOrReset());
    this.btnClear.addEventListener('click', () => this.callbacks.onClearHull());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());
    this.btnLevels.addEventListener('click', () => this.openLevelSelect());

    const bindHold = (el: HTMLElement, dir: number) => {
      const start = (e: Event) => {
        e.preventDefault();
        el.classList.add('active');
        this.callbacks.onThrottleChange(dir);
      };
      const end = () => {
        el.classList.remove('active');
        this.callbacks.onThrottleChange(0);
      };
      el.addEventListener('pointerdown', start);
      el.addEventListener('pointerup', end);
      el.addEventListener('pointerleave', end);
      el.addEventListener('pointercancel', end);
    };

    bindHold(this.btnAstern, -1);
    bindHold(this.btnAhead, 1);

    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop && this.modalCard.dataset.dismissible === 'true') {
        this.closeModal();
      }
    });
  }

  public setActiveTool(tool: ToolId): void {
    for (const [id, btn] of this.toolButtons) {
      btn.classList.toggle('active', id === tool);
    }
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX: Off' : 'SFX: On';
  }

  public setMedals(medals: Record<number, MedalTier>): void {
    this.currentMedals = { ...medals };
  }

  public setPhase(phase: GamePhase, level: LevelDef): void {
    this.currentLevelId = level.id;
    const isTitle = phase === 'title';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudTop.classList.toggle('hidden', isTitle);
    this.hudBottom.classList.toggle('hidden', isTitle);
    this.harborTip.classList.toggle('hidden', isTitle || phase === 'victory' || phase === 'failed');

    if (isTitle) {
      this.closeModal();
      return;
    }

    const liquid = LIQUIDS[level.liquid];
    this.elLevelName.textContent = level.name;
    this.elGoldCap.textContent = `$${level.goldBudget}`;
    this.elLiquidLabel.textContent = `${liquid.name} ${liquid.density.toFixed(2)}`;

    // Position the liquid density marker on the 0..1.50 gauge scale
    const pct = Math.max(10, Math.min(92, (liquid.density / 1.5) * 100));
    this.elLiquidMarker.style.left = `${pct}%`;

    const isBuild = phase === 'build';
    this.paletteBar.style.display = isBuild ? 'flex' : 'none';
    this.sailControls.classList.toggle('hidden', isBuild);
    this.btnClear.style.display = isBuild ? 'inline-block' : 'none';

    if (isBuild) {
      this.btnLaunch.textContent = 'Launch Barge';
      this.btnLaunch.classList.remove('btn-reset');
      this.harborTip.innerHTML = level.tip;
    } else {
      this.btnLaunch.textContent = 'Reset to Drydock';
      this.btnLaunch.classList.add('btn-reset');
      this.harborTip.innerHTML = this.isCoarsePointer
        ? 'Hold <b>Ahead</b> to boost across the harbor or <b>Astern</b> to trim speed!'
        : 'Sailing! Hold <b>Right / D</b> for Full Ahead, <b>Left / A</b> for Astern, <b>R</b> to Reset.';
    }
  }

  public updateStats(
    stats: BargeStats,
    level: LevelDef,
    phase: GamePhase,
    plimsollSubmerged = false
  ): void {
    const liquid = LIQUIDS[level.liquid];
    this.elCost.textContent = `$${stats.cost}`;
    this.elCost.style.color = stats.cost > level.goldBudget ? '#b53528' : '#14283e';

    this.elMass.textContent = stats.totalMass.toFixed(2);
    this.elVol.textContent = String(stats.totalVolume);
    this.elDensity.textContent = `${stats.avgDensity.toFixed(2)} g/cm³`;

    const fillPct = Math.max(2, Math.min(100, (stats.avgDensity / 1.5) * 100));
    this.elGaugeFill.style.width = `${fillPct}%`;

    const ratioToLiquid = stats.avgDensity / liquid.density;
    this.elDensity.classList.remove('warn', 'danger');
    this.elGaugeFill.classList.remove('warn', 'danger');

    if (stats.avgDensity >= liquid.density) {
      this.elDensity.classList.add('danger');
      this.elGaugeFill.classList.add('danger');
      this.elBuoyStatus.textContent = `WILL SINK (>= ${liquid.density.toFixed(2)})`;
    } else if (ratioToLiquid > 0.88) {
      this.elDensity.classList.add('warn');
      this.elGaugeFill.classList.add('warn');
      this.elBuoyStatus.textContent = `Low freeboard — floats barely`;
    } else {
      this.elBuoyStatus.textContent = `FLOATS (< ${liquid.density.toFixed(2)} g/cm³)`;
    }

    // Plimsoll & structural status pill
    this.elPlimsoll.classList.remove('warn', 'danger');
    if (!stats.isConnected && phase === 'build') {
      this.elPlimsoll.textContent = 'HULL SPLIT!';
      this.elPlimsoll.classList.add('danger');
    } else if (stats.maxStressRatio > 1.0) {
      this.elPlimsoll.textContent = 'BUCKLE RISK!';
      this.elPlimsoll.classList.add('danger');
    } else if (plimsollSubmerged || stats.avgDensity >= liquid.density) {
      this.elPlimsoll.textContent = 'PLIMSOLL: FLOODING';
      this.elPlimsoll.classList.add('danger');
    } else if (stats.maxStressRatio > 0.72 || ratioToLiquid > 0.88) {
      this.elPlimsoll.textContent = 'PLIMSOLL: CAUTION';
      this.elPlimsoll.classList.add('warn');
    } else {
      this.elPlimsoll.textContent = 'PLIMSOLL: SAFE';
    }
  }

  public showVictoryModal(
    level: LevelDef,
    stats: BargeStats,
    timeSec: number,
    medal: MedalTier
  ): void {
    const hasNext = level.id < LEVELS.length;
    const medalLabel =
      medal === 'gold' ? 'GOLD HARBOR MEDAL' : medal === 'silver' ? 'SILVER MEDAL' : 'BRONZE MEDAL';
    const medalClass =
      medal === 'gold' ? 'medal-gold' : medal === 'silver' ? 'medal-silver' : 'medal-bronze';

    this.modalCard.dataset.dismissible = 'false';
    this.modalCard.innerHTML = `
      <h2 class="modal-title">Cargo Delivered!</h2>
      <div class="medal-row">
        <span class="medal-badge ${medalClass}">${medalLabel}</span>
      </div>
      <p class="modal-body">
        Splendid shipbuilding! Your barge crossed <b>${level.name}</b> cleanly above the Plimsoll waterline.
      </p>
      <div class="report-grid">
        <div class="report-cell">
          <div class="report-label">Density</div>
          <div class="report-val">${stats.avgDensity.toFixed(2)}</div>
        </div>
        <div class="report-cell">
          <div class="report-label">Hull Cost</div>
          <div class="report-val">$${stats.cost}</div>
        </div>
        <div class="report-cell">
          <div class="report-label">Sail Time</div>
          <div class="report-val">${timeSec.toFixed(1)}s</div>
        </div>
      </div>
      <div class="modal-actions">
        <button id="modal-retry" class="btn-navy" type="button">Rebuild</button>
        ${
          hasNext
            ? `<button id="modal-next" class="btn-brass" type="button">Next Harbor &rarr;</button>`
            : `<button id="modal-next" class="btn-brass" type="button">Play Again</button>`
        }
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');

    this.modalCard.querySelector('#modal-retry')?.addEventListener('click', () => {
      this.closeModal();
      this.callbacks.onLaunchOrReset();
    });
    this.modalCard.querySelector('#modal-next')?.addEventListener('click', () => {
      this.closeModal();
      this.callbacks.onNextLevel();
    });
  }

  public showFailModal(reason: string, stats: BargeStats, liquidDensity: number): void {
    this.modalCard.dataset.dismissible = 'false';
    this.modalCard.innerHTML = `
      <h2 class="modal-title" style="color:#b53528;">Barge Lost!</h2>
      <p class="modal-body">${reason}</p>
      <div class="report-grid">
        <div class="report-cell">
          <div class="report-label">Your Density</div>
          <div class="report-val">${stats.avgDensity.toFixed(2)}</div>
        </div>
        <div class="report-cell">
          <div class="report-label">Liquid Limit</div>
          <div class="report-val">&lt; ${liquidDensity.toFixed(2)}</div>
        </div>
        <div class="report-cell">
          <div class="report-label">Mass / Vol</div>
          <div class="report-val">${stats.totalMass.toFixed(1)} / ${stats.totalVolume}</div>
        </div>
      </div>
      <div class="modal-actions">
        <button id="modal-back-drydock" class="btn-brass" type="button">Return to Drydock</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');

    this.modalCard.querySelector('#modal-back-drydock')?.addEventListener('click', () => {
      this.closeModal();
      this.callbacks.onLaunchOrReset();
    });
  }

  public openLevelSelect(): void {
    this.modalCard.dataset.dismissible = 'true';
    const rowsHtml = LEVELS.map((lvl) => {
      const liq = LIQUIDS[lvl.liquid];
      const medal = this.currentMedals[lvl.id] ?? 'none';
      const medalTxt =
        medal === 'gold'
          ? 'GOLD'
          : medal === 'silver'
          ? 'SILVER'
          : medal === 'bronze'
          ? 'BRONZE'
          : '—';
      const curClass = lvl.id === this.currentLevelId ? 'current' : '';
      return `
        <div class="level-row ${curClass}" data-level-id="${lvl.id}">
          <div>
            <div class="level-row-name">${lvl.name}</div>
            <div class="level-row-sub">${liq.name} (${liq.density.toFixed(2)} g/cm³) · Gold &le; $${lvl.goldBudget}</div>
          </div>
          <div class="level-row-medal">${medalTxt}</div>
        </div>
      `;
    }).join('');

    this.modalCard.innerHTML = `
      <h2 class="modal-title">Harbor Logbook</h2>
      <div class="level-list">${rowsHtml}</div>
      <div class="modal-actions">
        <button id="modal-close" class="btn-navy" type="button">Close</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');

    this.modalCard.querySelector('#modal-close')?.addEventListener('click', () => this.closeModal());
    this.modalCard.querySelectorAll('.level-row').forEach((row) => {
      row.addEventListener('click', () => {
        const id = Number((row as HTMLElement).dataset.levelId);
        this.closeModal();
        this.callbacks.onSelectLevel(id);
      });
    });
  }

  public closeModal(): void {
    this.modalBackdrop.classList.add('hidden');
  }
}
