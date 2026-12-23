import EventEmitter from 'eventemitter3';
import { AudioManager } from '../audio';
import { ELEMENT_BY_NUMBER, FAMILY_META, LEVELS, UPGRADES } from '../data/elements';
import { isTouchDevice } from '../platform';
import { CityScene } from '../scenes/CityScene';
import { ElementData, GameStateSnapshot, LevelConfig, UpgradeId } from '../types';

export class HudController {
  private scene: CityScene;
  private bus: EventEmitter;
  private audio: AudioManager;
  private currentQueue: ElementData[] = [];
  private currentLevel: LevelConfig = LEVELS[0];
  private latestState: GameStateSnapshot;

  // DOM elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private topBar = document.getElementById('top-bar')!;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private bottomDock = document.getElementById('bottom-dock')!;
  private camControls = document.getElementById('cam-controls')!;
  private hudLevelName = document.getElementById('hud-level-name')!;
  private hudProgress = document.getElementById('hud-progress')!;
  private hudCredits = document.getElementById('hud-credits')!;
  private auditPill = document.getElementById('audit-pill')!;
  private hudAuditFill = document.getElementById('hud-audit-fill')!;
  private hudAuditSec = document.getElementById('hud-audit-sec')!;
  private hudFaultyBadge = document.getElementById('hud-faulty-badge')!;
  private btnUpgrades = document.getElementById('btn-upgrades') as HTMLButtonElement;
  private btnHelp = document.getElementById('btn-help') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
  private btnZoomIn = document.getElementById('btn-zoom-in') as HTMLButtonElement;
  private btnZoomOut = document.getElementById('btn-zoom-out') as HTMLButtonElement;
  private btnZoomFit = document.getElementById('btn-zoom-fit') as HTMLButtonElement;
  private clueTitle = document.getElementById('clue-title')!;
  private clueChips = document.getElementById('clue-chips')!;
  private architectQuip = document.getElementById('architect-quip')!;
  private dockTip = document.getElementById('dock-tip')!;
  private residentStrip = document.getElementById('resident-strip')!;
  private toastArea = document.getElementById('toast-area')!;
  private modalRoot = document.getElementById('modal-root')!;
  private modalContent = document.getElementById('modal-content')!;

  constructor(scene: CityScene, bus: EventEmitter, audio: AudioManager) {
    this.scene = scene;
    this.bus = bus;
    this.audio = audio;
    this.latestState = scene.getSnapshot();

    if (isTouchDevice()) {
      this.dockTip.textContent = 'Tap card → Tap grid cell (Drag to pan)';
    }

    this.bindDomEvents();
    this.bindBusEvents();
  }

  private bindDomEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('bloom', 0.65);
      this.titleOverlay.classList.add('hidden');
      this.topBar.style.display = 'flex';
      this.bottomDock.style.display = 'flex';
      this.camControls.style.display = 'flex';
      this.scene.startGame();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? '🔇' : '🔊';
    });

    this.btnHint.addEventListener('click', () => {
      this.audio.unlock();
      this.scene.triggerHint();
    });

    this.btnUpgrades.addEventListener('click', () => {
      this.audio.unlock();
      this.openUpgradesModal();
    });

    this.btnHelp.addEventListener('click', () => {
      this.audio.unlock();
      this.openGuideModal();
    });

    this.btnZoomIn.addEventListener('click', () => this.scene.adjustZoom(1.18));
    this.btnZoomOut.addEventListener('click', () => this.scene.adjustZoom(0.84));
    this.btnZoomFit.addEventListener('click', () => this.scene.fitCameraToLevel());

    this.modalRoot.addEventListener('click', (e) => {
      if (e.target === this.modalRoot && this.latestState.screen === 'playing') {
        this.closeModal();
      }
    });
  }

  private bindBusEvents(): void {
    this.bus.on('state:changed', (snap: GameStateSnapshot) => {
      this.latestState = snap;
      this.renderTopBar(snap);
      if (snap.screen === 'level_complete') {
        this.openLevelCompleteModal(snap);
      } else if (snap.screen === 'victory') {
        this.openVictoryModal(snap);
      }
    });

    this.bus.on('hud:tick', ({ auditTimer, auditInterval }: { auditTimer: number; auditInterval: number }) => {
      const pct = Math.max(0, Math.min(100, (auditTimer / Math.max(1, auditInterval)) * 100));
      this.hudAuditFill.style.width = `${pct}%`;
      this.hudAuditSec.textContent = `${Math.ceil(auditTimer)}s`;
      this.auditPill.classList.toggle('urgent', auditTimer <= 8 && this.latestState.faultyCount > 0);
    });

    this.bus.on(
      'queue:updated',
      ({ queue, selected, level }: { queue: ElementData[]; selected: number | null; level: LevelConfig }) => {
        this.currentQueue = queue;
        this.currentLevel = level;
        this.renderQueue(queue, selected, level);
        this.renderCluePanel(selected ? ELEMENT_BY_NUMBER.get(selected) ?? null : null);
      }
    );

    this.bus.on('selection:changed', (el: ElementData) => {
      this.renderQueue(this.currentQueue, el.atomicNumber, this.currentLevel);
      this.renderCluePanel(el);
    });

    this.bus.on('architect:say', (msg: string) => {
      this.architectQuip.textContent = msg;
    });

    this.bus.on('toast', ({ text, tone }: { text: string; tone?: string }) => {
      this.showToast(text, tone ?? 'calm');
    });
  }

  private renderTopBar(snap: GameStateSnapshot): void {
    this.hudLevelName.textContent = snap.levelName.split(':')[0];
    this.hudProgress.textContent = `${snap.placedCorrect}/${snap.totalTargets}`;
    this.hudCredits.textContent = String(snap.credits);

    if (snap.faultyCount > 0) {
      this.hudFaultyBadge.style.display = 'inline-block';
      this.hudFaultyBadge.textContent = `${snap.faultyCount} ⚠`;
    } else {
      this.hudFaultyBadge.style.display = 'none';
    }
  }

  private renderQueue(queue: ElementData[], selectedNum: number | null, level: LevelConfig): void {
    this.residentStrip.innerHTML = '';
    if (queue.length === 0) {
      const done = document.createElement('div');
      done.style.padding = '12px';
      done.style.fontSize = '13px';
      done.style.color = '#3ca374';
      done.style.fontWeight = '700';
      done.textContent = 'All cards placed! Fix any ⚠ faulty isotopes to complete the district.';
      this.residentStrip.appendChild(done);
      return;
    }

    queue.forEach((el) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `el-card${el.atomicNumber === selectedNum ? ' selected' : ''}`;
      const famColor = FAMILY_META[el.family].hexColor;
      const numLabel = level.hideAtomicNumber ? '#?' : `#${el.atomicNumber}`;
      card.innerHTML = `
        <span class="el-num">${numLabel}</span>
        <span class="el-sym">${el.symbol}</span>
        <span class="el-name">${el.name}</span>
        <span class="el-band" style="background:${famColor}"></span>
      `;
      card.addEventListener('click', () => {
        this.audio.unlock();
        this.scene.selectElement(el.atomicNumber);
      });
      this.residentStrip.appendChild(card);
    });
  }

  private renderCluePanel(el: ElementData | null): void {
    if (!el) {
      this.clueTitle.textContent = 'Check Faulty Buildings';
      this.clueChips.innerHTML = '';
      return;
    }
    const numStr = this.currentLevel.hideAtomicNumber ? '' : ` (#${el.atomicNumber})`;
    this.clueTitle.textContent = `${el.symbol} — ${el.name}${numStr}`;

    const chips = [
      `<strong>Shells:</strong> ${el.period}`,
      `<strong>Valence:</strong> ${el.valence}`,
      `<strong>Water:</strong> ${el.waterReactivity}`,
      `<strong>Conductivity:</strong> ${el.conductivity}`,
      `<strong>Luster:</strong> ${el.luster}`,
      `<strong>State:</strong> ${el.state}`,
    ];
    this.clueChips.innerHTML = chips.map((c) => `<span class="chip">${c}</span>`).join('');
  }

  private showToast(text: string, tone: string): void {
    const el = document.createElement('div');
    el.className = `toast ${tone}`;
    el.textContent = text;
    this.toastArea.innerHTML = '';
    this.toastArea.appendChild(el);
    window.setTimeout(() => {
      el.remove();
    }, 3400);
  }

  private openModal(html: string): void {
    this.scene.setPaused(true);
    this.modalContent.innerHTML = html;
    this.modalRoot.classList.add('open');
  }

  private closeModal(): void {
    this.modalRoot.classList.remove('open');
    this.scene.setPaused(false);
  }

  private openUpgradesModal(): void {
    const snap = this.latestState;
    const rows = UPGRADES.map((u) => {
      const owned = snap.upgrades[u.id];
      const canBuy = !owned && snap.credits >= u.cost;
      return `
        <div class="upgrade-row">
          <div class="upgrade-info">
            <strong>${u.icon} ${u.name}</strong>
            <span>${u.description}</span>
          </div>
          <button class="hud-btn ${owned ? 'teal' : 'amber'}" data-upgrade="${u.id}" ${
            owned || !canBuy ? 'disabled' : ''
          }>
            ${owned ? '✓ Owned' : `${u.cost} ⚡`}
          </button>
        </div>
      `;
    }).join('');

    this.openModal(`
      <h2 class="modal-title">
        <span>🛠 City Upgrades</span>
        <span class="credits-val">${snap.credits} ⚡</span>
      </h2>
      ${rows}
      <div class="modal-actions">
        <button class="hud-btn primary" id="modal-close-btn" type="button">Back to City</button>
      </div>
    `);

    this.modalContent.querySelectorAll<HTMLButtonElement>('[data-upgrade]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.upgrade as UpgradeId;
        if (this.scene.buyUpgrade(id)) {
          this.openUpgradesModal();
        }
      });
    });
    this.modalContent.querySelector('#modal-close-btn')?.addEventListener('click', () => this.closeModal());
  }

  private openGuideModal(): void {
    const items = Object.values(FAMILY_META)
      .map(
        (f) => `
        <div class="legend-item">
          <span class="legend-swatch" style="background:${f.hexColor}"></span>
          <div><strong>${f.label}</strong><br/>${f.buildingDesc}</div>
        </div>
      `
      )
      .join('');

    this.openModal(`
      <h2 class="modal-title">📘 Architect's Periodic Guide</h2>
      <p style="margin:0;font-size:13.5px;line-height:1.4;">
        <strong>Periods (Floors P1–P7)</strong> match an element's <strong>electron shells</strong>.<br/>
        <strong>Groups (Columns 1–18)</strong> match <strong>valence electrons &amp; chemical family</strong>.<br/>
        Click any wobbling <strong>⚠ Faulty Isotope</strong> to pick it back up before the Radioactive Inspector doubles your fines!
      </p>
      <div class="legend-grid">${items}</div>
      <div class="modal-actions">
        <button class="hud-btn primary" id="modal-close-btn" type="button">Got It!</button>
      </div>
    `);
    this.modalContent.querySelector('#modal-close-btn')?.addEventListener('click', () => this.closeModal());
  }

  private openLevelCompleteModal(snap: GameStateSnapshot): void {
    const nextLvl = LEVELS[snap.levelIndex + 1];
    this.openModal(`
      <h2 class="modal-title">🎉 ${snap.levelName} Rebuilt!</h2>
      <p style="margin:0;font-size:14.5px;line-height:1.45;">
        Magnificent zoning, Architect! Every element resident is happily settled in its exact Group &amp; Period neighborhood.
      </p>
      <div class="upgrade-row">
        <div class="upgrade-info">
          <strong>District Bonus Earned</strong>
          <span>Total Credits: ${snap.credits} ⚡ • Total Score: ${snap.score}</span>
        </div>
      </div>
      <p style="margin:0;font-size:13.5px;color:#63546b;">
        Next up: <strong>${nextLvl.name}</strong> — ${nextLvl.subtitle}
      </p>
      <div class="modal-actions">
        <button class="hud-btn teal" id="modal-next-btn" type="button">Build Next District →</button>
      </div>
    `);
    this.modalContent.querySelector('#modal-next-btn')?.addEventListener('click', () => {
      this.closeModal();
      this.scene.nextLevel();
    });
  }

  private openVictoryModal(snap: GameStateSnapshot): void {
    this.openModal(`
      <h2 class="modal-title">🏆 Periodic Metropolis Complete!</h2>
      <p style="margin:0;font-size:14.5px;line-height:1.45;">
        You mastered Groups, Periods, and Chemical Families across the entire Periodic City! The Radioactive Inspector has officially stamped your skyline 100% stable.
      </p>
      <div class="upgrade-row">
        <div class="upgrade-info">
          <strong>Final Architectural Score: ${snap.score}</strong>
          <span>Chemical Energy Credits Remaining: ${snap.credits} ⚡</span>
        </div>
      </div>
      <div class="modal-actions">
        <button class="hud-btn primary" id="modal-replay-btn" type="button">Play Again</button>
      </div>
    `);
    this.modalContent.querySelector('#modal-replay-btn')?.addEventListener('click', () => {
      this.closeModal();
      this.scene.restartGame();
    });
  }
}
