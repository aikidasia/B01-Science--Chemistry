import { DISHES, INGREDIENTS, UPGRADES } from './data';
import { CarriedItem, ChangeType, OrderItem, TriviaQuestion, UpgradeId } from './types';

export interface UICallbacks {
  onStartGame: () => void;
  onRestartGame: () => void;
  onToggleMute: () => boolean;
  onOpenUpgrades: () => void;
  onCloseUpgrades: () => void;
  onBuyUpgrade: (id: UpgradeId) => void;
  onAnswerInspection: (choice: ChangeType) => { correct: boolean; explanation: string };
  onContinueAfterInspection: () => void;
}

export class CafeUI {
  private cb: UICallbacks;

  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudStreak = document.getElementById('hud-streak')!;
  private hudStreakPill = document.getElementById('hud-streak-pill')!;
  private hudLives = document.getElementById('hud-lives')!;
  private hudTokens = document.getElementById('hud-tokens')!;
  private ordersStrip = document.getElementById('orders-strip')!;
  private carryingPill = document.getElementById('carrying-pill')!;
  private controlsHint = document.getElementById('controls-hint')!;

  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private titleControlsNote = document.getElementById('title-controls-note')!;

  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnOpenUpgrades = document.getElementById('btn-open-upgrades') as HTMLButtonElement;

  private inspectionModal = document.getElementById('inspection-modal')!;
  private inspectionQuestion = document.getElementById('inspection-question')!;
  private inspectionChoices = document.getElementById('inspection-choices')!;
  private btnAnsPhysical = document.getElementById('btn-ans-physical') as HTMLButtonElement;
  private btnAnsChemical = document.getElementById('btn-ans-chemical') as HTMLButtonElement;
  private inspectionFeedback = document.getElementById('inspection-feedback')!;
  private btnInspectionContinue = document.getElementById('btn-inspection-continue') as HTMLButtonElement;

  private upgradeModal = document.getElementById('upgrade-modal')!;
  private upgradeTokenCount = document.getElementById('upgrade-token-count')!;
  private upgradesGrid = document.getElementById('upgrades-grid')!;
  private btnCloseUpgrades = document.getElementById('btn-close-upgrades') as HTMLButtonElement;

  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private sumScore = document.getElementById('sum-score')!;
  private sumBest = document.getElementById('sum-best')!;
  private sumServed = document.getElementById('sum-served')!;
  private sumInspections = document.getElementById('sum-inspections')!;
  private btnRestart = document.getElementById('btn-restart-game') as HTMLButtonElement;

  constructor(cb: UICallbacks) {
    this.cb = cb;
    this.updateDeviceHints();
    this.bindEvents();
  }

  private updateDeviceHints(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.controlsHint.textContent = 'Tap any ingredient, station, or counter!';
      this.titleControlsNote.innerHTML =
        '<strong>Tap any ingredient crate</strong>, then <strong>tap a Physical or Chemical station</strong>, then <strong>tap Serve</strong>!';
    }
  }

  private ready = false;

  private bindEvents(): void {
    this.btnStart.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.ready) this.cb.onStartGame();
    });
    this.titleOverlay.addEventListener('click', () => {
      if (this.ready && !this.titleOverlay.classList.contains('hidden')) {
        this.cb.onStartGame();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (
        this.ready &&
        !this.titleOverlay.classList.contains('hidden') &&
        (e.code === 'Space' || e.code === 'Enter')
      ) {
        e.preventDefault();
        this.cb.onStartGame();
      }
    });
    this.btnRestart.addEventListener('click', () => this.cb.onRestartGame());

    this.btnMute.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.btnMute.textContent = muted ? '🔇' : '🔊';
    });

    this.btnOpenUpgrades.addEventListener('click', () => this.cb.onOpenUpgrades());
    this.btnCloseUpgrades.addEventListener('click', () => this.cb.onCloseUpgrades());

    this.btnAnsPhysical.addEventListener('click', () => this.handleInspectionChoice('physical'));
    this.btnAnsChemical.addEventListener('click', () => this.handleInspectionChoice('chemical'));
    this.btnInspectionContinue.addEventListener('click', () => {
      this.inspectionModal.classList.add('hidden');
      this.cb.onContinueAfterInspection();
    });
  }

  public setReady(): void {
    this.ready = true;
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'PLAY!';
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.inspectionModal.classList.add('hidden');
    this.upgradeModal.classList.add('hidden');
    this.gameoverOverlay.classList.add('hidden');
  }

  public showPlaying(): void {
    this.titleOverlay.classList.add('hidden');
    this.inspectionModal.classList.add('hidden');
    this.upgradeModal.classList.add('hidden');
    this.gameoverOverlay.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
  }

  public updateStats(
    score: number,
    streak: number,
    lives: number,
    maxLives: number,
    tokens: number
  ): void {
    this.hudScore.textContent = String(score);
    const mult = Math.min(5, 1 + Math.floor(streak / 2));
    this.hudStreak.textContent = `x${mult}`;
    if (mult >= 2) {
      this.hudStreakPill.classList.add('hot');
    } else {
      this.hudStreakPill.classList.remove('hot');
    }
    const hearts = '❤️'.repeat(Math.max(0, lives)) + '🤍'.repeat(Math.max(0, maxLives - lives));
    this.hudLives.textContent = hearts;
    this.hudTokens.textContent = String(tokens);
  }

  public updateCarrying(item: CarriedItem | null): void {
    if (!item) {
      this.carryingPill.innerHTML = `<span id="carrying-label">Hands: Empty — Grab an ingredient!</span>`;
      return;
    }
    const tag =
      item.kind === 'dish'
        ? item.id === 'scrap'
          ? ' (Recycle it!)'
          : ' — Take to SERVE!'
        : ' — Take to a Prep Station!';
    this.carryingPill.innerHTML = `<img src="${item.icon}" alt="" /><span>Holding: <strong>${item.label}</strong>${tag}</span>`;
  }

  public renderOrders(orders: OrderItem[]): void {
    this.ordersStrip.innerHTML = '';
    for (const order of orders) {
      const def = DISHES[order.dishId as Exclude<typeof order.dishId, 'scrap'>];
      if (!def) continue;
      const pct = Math.max(0, Math.min(100, (order.patience / order.maxPatience) * 100));
      const barColor = pct > 50 ? '#22c55e' : pct > 25 ? '#f59e0b' : '#ef4444';
      const ing = INGREDIENTS[def.ingredient];

      const card = document.createElement('div');
      card.className = `order-card ${order.hideTypeBadge ? '' : def.changeType}${pct < 25 ? ' urgent' : ''}`;

      const badgeHtml = order.hideTypeBadge
        ? `<span class="order-badge mystery">? Type</span>`
        : `<span class="order-badge ${def.changeType}">${def.changeType === 'physical' ? '❄️ Phys' : '🔥 Chem'}</span>`;

      card.innerHTML = `
        <div class="order-header">
          <img class="order-dish-img" src="${def.icon}" alt="${def.name}" />
          <div class="order-title-col">
            <div class="order-dish-name">${def.name}</div>
            <div class="order-meta-row">
              ${badgeHtml}
              <span class="order-hint">${ing.shortLabel}</span>
            </div>
          </div>
        </div>
        <div class="patience-track">
          <div class="patience-fill" style="width:${pct.toFixed(1)}%; background:${barColor};"></div>
        </div>
      `;
      this.ordersStrip.appendChild(card);
    }
  }

  public showInspection(q: TriviaQuestion): void {
    this.inspectionQuestion.textContent = q.prompt;
    this.inspectionChoices.classList.remove('hidden');
    this.inspectionFeedback.classList.add('hidden');
    this.btnInspectionContinue.classList.add('hidden');
    this.btnAnsPhysical.disabled = false;
    this.btnAnsChemical.disabled = false;
    this.inspectionModal.classList.remove('hidden');
  }

  private handleInspectionChoice(choice: ChangeType): void {
    this.btnAnsPhysical.disabled = true;
    this.btnAnsChemical.disabled = true;
    const result = this.cb.onAnswerInspection(choice);
    this.inspectionChoices.classList.add('hidden');
    this.inspectionFeedback.className = `inspection-feedback ${result.correct ? 'correct' : 'wrong'}`;
    this.inspectionFeedback.innerHTML = result.correct
      ? `<strong>✅ Spot-Check Passed! (+250 pts, +2 ♻️ Tokens)</strong><br/>${result.explanation}`
      : `<strong>🔬 Science Note:</strong><br/>${result.explanation}`;
    this.inspectionFeedback.classList.remove('hidden');
    this.btnInspectionContinue.classList.remove('hidden');
  }

  public showUpgrades(tokens: number, levels: Record<UpgradeId, number>): void {
    this.upgradeTokenCount.textContent = String(tokens);
    this.upgradesGrid.innerHTML = '';

    for (const def of UPGRADES) {
      const lv = levels[def.id] || 0;
      const maxed = lv >= def.maxLevel;
      const cost = def.baseCost + lv * def.costStep;
      const canAfford = !maxed && tokens >= cost;

      const card = document.createElement('div');
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div>
          <div class="upgrade-card-title">
            <span>${def.icon} ${def.name}</span>
            <span style="font-size:13px; color:#b45309;">Lv ${lv}/${def.maxLevel}</span>
          </div>
          <div class="upgrade-card-desc">${def.description}</div>
        </div>
        <button class="upgrade-buy-btn" ${canAfford ? '' : 'disabled'}>
          ${maxed ? 'MAXED!' : `Upgrade (${cost} ♻️)`}
        </button>
      `;
      const btn = card.querySelector('button')!;
      if (canAfford) {
        btn.addEventListener('click', () => this.cb.onBuyUpgrade(def.id));
      }
      this.upgradesGrid.appendChild(card);
    }

    this.upgradeModal.classList.remove('hidden');
  }

  public hideUpgrades(): void {
    this.upgradeModal.classList.add('hidden');
  }

  public showGameOver(score: number, bestScore: number, served: number, inspections: number): void {
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.inspectionModal.classList.add('hidden');
    this.upgradeModal.classList.add('hidden');
    this.sumScore.textContent = String(score);
    this.sumBest.textContent = String(bestScore);
    this.sumServed.textContent = String(served);
    this.sumInspections.textContent = String(inspections);
    this.gameoverOverlay.classList.remove('hidden');
  }
}
