import { ALLOY_CODEX, getOrderByIndex } from './data/chemistry';
import { forgeAudio } from './audio';
import { ForgeScene } from './scenes/ForgeScene';
import { GameRuntimeState, ImpurityKind } from './types';

export class UIController {
  private scene: ForgeScene;
  private toastTimer: number | null = null;

  private hudTop: HTMLElement;
  private hudBottom: HTMLElement;
  private powerVal: HTMLElement;
  private powerBar: HTMLElement;
  private scoreVal: HTMLElement;
  private streakVal: HTMLElement;
  private orderTitle: HTMLElement;
  private orderBasePill: HTMLElement;
  private reqStrength: HTMLElement;
  private reqCond: HTMLElement;
  private orderHint: HTMLElement;
  private codexCount: HTMLElement;
  private btnMode: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private btnBaseToggle: HTMLButtonElement;
  private liveStr: HTMLElement;
  private liveCond: HTMLElement;
  private liveAlloy: HTMLElement;
  private brownoutBanner: HTMLElement;
  private clampFill: HTMLElement;
  private toastBanner: HTMLElement;
  private titleOverlay: HTMLElement;
  private gameoverOverlay: HTMLElement;
  private gameoverSummary: HTMLElement;
  private codexOverlay: HTMLElement;
  private codexGrid: HTMLElement;
  private atomButtons: HTMLButtonElement[];

  constructor(scene: ForgeScene) {
    this.scene = scene;

    this.hudTop = document.getElementById('hud-top')!;
    this.hudBottom = document.getElementById('hud-bottom')!;
    this.powerVal = document.getElementById('hud-power-val')!;
    this.powerBar = document.getElementById('hud-power-bar')!;
    this.scoreVal = document.getElementById('hud-score-val')!;
    this.streakVal = document.getElementById('hud-streak-val')!;
    this.orderTitle = document.getElementById('order-title')!;
    this.orderBasePill = document.getElementById('order-base-pill')!;
    this.reqStrength = document.getElementById('req-strength')!;
    this.reqCond = document.getElementById('req-cond')!;
    this.orderHint = document.getElementById('order-hint')!;
    this.codexCount = document.getElementById('codex-count')!;
    this.btnMode = document.getElementById('btn-mode') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnBaseToggle = document.getElementById('btn-base-toggle') as HTMLButtonElement;
    this.liveStr = document.getElementById('live-str')!;
    this.liveCond = document.getElementById('live-cond')!;
    this.liveAlloy = document.getElementById('live-alloy')!;
    this.brownoutBanner = document.getElementById('brownout-banner')!;
    this.clampFill = document.getElementById('clamp-fill')!;
    this.toastBanner = document.getElementById('toast-banner')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.gameoverOverlay = document.getElementById('gameover-overlay')!;
    this.gameoverSummary = document.getElementById('gameover-summary')!;
    this.codexOverlay = document.getElementById('codex-overlay')!;
    this.codexGrid = document.getElementById('codex-grid')!;
    this.atomButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.atom-btn'));

    // Touch-friendly device-aware control hint on Title screen
    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    const titleHint = document.getElementById('title-hint');
    if (titleHint && isCoarse) {
      titleHint.textContent = 'Tap or drag atoms onto lattice sites · Tap CLAMP rapidly during brownouts';
    }

    this.bindEvents();
    this.scene.bus.on('stateChanged', (state: GameRuntimeState) => this.render(state));
    this.scene.bus.on('toast', (payload: { text: string; kind: 'success' | 'fail' | 'codex' }) =>
      this.showToast(payload.text, payload.kind)
    );

    this.render(this.scene.getRuntimeState());
  }

  private bindEvents(): void {
    document.getElementById('btn-start-orders')?.addEventListener('click', () => {
      this.scene.startOrders();
    });
    document.getElementById('btn-start-sandbox')?.addEventListener('click', () => {
      this.scene.startSandbox();
    });
    document.getElementById('btn-restart')?.addEventListener('click', () => {
      this.scene.startOrders();
    });
    document.getElementById('btn-go-sandbox')?.addEventListener('click', () => {
      this.scene.startSandbox();
    });
    document.getElementById('btn-strike')?.addEventListener('click', () => {
      this.scene.triggerStrike();
    });
    document.getElementById('btn-clear')?.addEventListener('click', () => {
      this.scene.clearLattice();
    });
    document.getElementById('btn-clamp')?.addEventListener('click', () => {
      this.scene.triggerClamp();
    });
    this.btnMode.addEventListener('click', () => {
      this.scene.toggleMode();
    });
    this.btnBaseToggle.addEventListener('click', () => {
      this.scene.toggleBaseMetal();
    });
    this.btnMute.addEventListener('click', () => {
      forgeAudio.unlock();
      const muted = forgeAudio.toggleMute();
      this.btnMute.textContent = muted ? 'SFX Off' : 'SFX On';
    });

    document.getElementById('btn-codex')?.addEventListener('click', () => {
      forgeAudio.unlock();
      forgeAudio.play('ui_click', 0.5);
      this.renderCodex(this.scene.getRuntimeState().unlockedCodex);
      this.codexOverlay.classList.remove('hidden');
    });
    document.getElementById('btn-codex-close')?.addEventListener('click', () => {
      forgeAudio.play('ui_click', 0.45);
      this.codexOverlay.classList.add('hidden');
    });
    this.codexOverlay.addEventListener('click', (e) => {
      if (e.target === this.codexOverlay) {
        this.codexOverlay.classList.add('hidden');
      }
    });

    for (const btn of this.atomButtons) {
      const atom = btn.dataset.atom as ImpurityKind;
      btn.addEventListener('pointerdown', () => {
        this.scene.selectImpurity(atom, true);
      });
      btn.addEventListener('click', () => {
        this.scene.selectImpurity(atom, false);
      });
    }
  }

  private render(state: GameRuntimeState): void {
    const playing = state.screen === 'playing';
    this.hudTop.classList.toggle('hidden', !playing);
    this.hudBottom.classList.toggle('hidden', !playing);
    this.titleOverlay.classList.toggle('hidden', state.screen !== 'title');
    this.gameoverOverlay.classList.toggle('hidden', state.screen !== 'gameover');

    if (state.screen === 'gameover') {
      this.gameoverSummary.textContent = `Reputation: ${state.score} · High Score: ${state.highScore} · Best Streak: ×${state.bestStreak} · Codex: ${state.unlockedCodex.length}/${ALLOY_CODEX.length}`;
    }

    // Power Meter
    this.powerVal.textContent = state.mode === 'sandbox' ? 'SANDBOX' : `${state.power}%`;
    this.powerBar.style.width = `${state.mode === 'sandbox' ? 100 : state.power}%`;
    this.powerBar.classList.toggle('low', state.mode === 'orders' && state.power <= 30);

    // Score & Streak
    this.scoreVal.textContent = String(state.score);
    this.streakVal.textContent = `×${state.streak}`;

    // Codex counter
    this.codexCount.textContent = `${state.unlockedCodex.length}/${ALLOY_CODEX.length}`;

    // Mode buttons
    this.btnMode.textContent = state.mode === 'orders' ? 'Sandbox' : 'Orders';
    this.btnBaseToggle.style.display = state.mode === 'sandbox' ? 'inline-flex' : 'none';
    this.btnBaseToggle.textContent = `Base: ${state.baseMetal}`;

    // Order Objective card
    if (state.mode === 'orders') {
      const order = getOrderByIndex(state.orderIndex);
      this.orderTitle.textContent = order.title;
      this.orderBasePill.textContent = `Base: ${order.baseMetal}`;
      this.reqStrength.textContent = `Strength ≥ ${order.minStrength}%`;
      this.reqCond.textContent = `Conductivity ≥ ${order.minConductivity}%`;
      this.reqStrength.classList.toggle(
        'met',
        state.evaluation.strength >= order.minStrength && !state.evaluation.isBrittleFail
      );
      this.reqCond.classList.toggle(
        'met',
        state.evaluation.conductivity >= order.minConductivity
      );
      this.orderHint.textContent = order.hint;
    } else {
      this.orderTitle.textContent = 'Free Chemistry Sandbox';
      this.orderBasePill.textContent = `Base: ${state.baseMetal}`;
      this.reqStrength.textContent = `Brittle: ${state.evaluation.brittleness}%`;
      this.reqCond.textContent = `Slip Lock: ${Math.round(state.evaluation.slipLockRatio * 100)}%`;
      this.reqStrength.classList.toggle('met', !state.evaluation.isBrittleFail);
      this.reqCond.classList.toggle('met', state.evaluation.conductivity >= 50);
      this.orderHint.textContent =
        'Switch between Cu and Fe, insert substitutional or interstitial atoms, and strike to discover all 7 Codex alloys!';
    }

    // Live Telemetry
    this.liveStr.textContent = `${state.evaluation.strength}%`;
    this.liveStr.style.color = state.evaluation.isBrittleFail ? '#ff6b6b' : '#f7efe6';
    this.liveCond.textContent = `${state.evaluation.conductivity}%`;
    this.liveAlloy.textContent = state.evaluation.isBrittleFail
      ? 'Brittle (Overloaded!)'
      : state.evaluation.identifiedAlloy
      ? state.evaluation.identifiedAlloy.name
      : `Custom ${state.baseMetal} Alloy`;

    // Selected atom button
    for (const btn of this.atomButtons) {
      btn.classList.toggle('selected', btn.dataset.atom === state.selectedImpurity);
    }

    // Brownout alert bar
    this.brownoutBanner.classList.toggle('active', playing && state.brownoutActive);
    this.clampFill.style.width = `${state.clampProgress}%`;
  }

  private renderCodex(unlockedIds: string[]): void {
    const unlocked = new Set(unlockedIds);
    this.codexGrid.innerHTML = '';

    for (const entry of ALLOY_CODEX) {
      const isUnlocked = unlocked.has(entry.id);
      const card = document.createElement('div');
      card.className = `codex-card ${isUnlocked ? 'unlocked' : 'locked'}`;
      card.innerHTML = isUnlocked
        ? `
          <div class="codex-card-title">${entry.name}</div>
          <div class="codex-formula">${entry.formula}</div>
          <div class="codex-desc">${entry.chemistryNote}</div>
          <div class="codex-stats">
            <span>${entry.targetStrengthLabel}</span>
            <span>${entry.targetConductivityLabel}</span>
          </div>
        `
        : `
          <div class="codex-card-title">??? (${entry.baseMetal} Alloy)</div>
          <div class="codex-formula">Undiscovered Entry</div>
          <div class="codex-desc">Forge this alloy on the anvil workbench to unlock its atomic bonding archive.</div>
          <div class="codex-stats">
            <span>Base: ${entry.baseMetal}</span>
            <span>Locked</span>
          </div>
        `;
      this.codexGrid.appendChild(card);
    }
  }

  private showToast(text: string, kind: 'success' | 'fail' | 'codex'): void {
    this.toastBanner.textContent = text;
    this.toastBanner.className = `hud-plate visible ${kind}`;
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('visible');
    }, 3400);
  }
}
