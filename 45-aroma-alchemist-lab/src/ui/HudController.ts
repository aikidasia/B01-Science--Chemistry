import { AudioManager } from '../audio';
import { SKELETONS, SKELETON_ORDER, getRecipeById } from '../chemistry';
import { persistSaveData } from '../platform';
import { LabScene } from '../scenes/LabScene';
import { SkeletonId } from '../types';

export class HudController {
  private scene: LabScene;
  private audio: AudioManager;
  private toastTimeout: number | null = null;

  private elCoins!: HTMLElement;
  private elRep!: HTMLElement;
  private elCrafted!: HTMLElement;
  private elFairBtn!: HTMLButtonElement;
  private elFairLabel!: HTMLElement;
  private elUpgradeDot!: HTMLElement;
  private elOrdersList!: HTMLElement;
  private elOrdersStatus!: HTMLElement;
  private elBeakerLabel!: HTMLElement;
  private elStability!: HTMLElement;
  private elSkeletonPicker!: HTMLElement;
  private elPropAroma!: HTMLElement;
  private elPropPolarity!: HTMLElement;
  private elPropPolarityBar!: HTMLElement;
  private elPropSolubility!: HTMLElement;
  private elPropHint!: HTMLElement;
  private elToast!: HTMLElement;
  private elTitleOverlay!: HTMLElement;
  private elStartBtn!: HTMLButtonElement;
  private elUpgradesModal!: HTMLElement;
  private elUpgradeList!: HTMLElement;
  private elGuideModal!: HTMLElement;
  private elMuteBtn!: HTMLButtonElement;

  constructor(scene: LabScene, audio: AudioManager) {
    this.scene = scene;
    this.audio = audio;
    this.cacheDom();
    this.bindEvents();
  }

  private cacheDom(): void {
    this.elCoins = document.getElementById('hud-coins')!;
    this.elRep = document.getElementById('hud-rep')!;
    this.elCrafted = document.getElementById('hud-crafted')!;
    this.elFairBtn = document.getElementById('btn-fair') as HTMLButtonElement;
    this.elFairLabel = document.getElementById('fair-label')!;
    this.elUpgradeDot = document.getElementById('upgrade-dot')!;
    this.elOrdersList = document.getElementById('orders-list')!;
    this.elOrdersStatus = document.getElementById('orders-status')!;
    this.elBeakerLabel = document.getElementById('inspector-beaker-label')!;
    this.elStability = document.getElementById('inspector-stability')!;
    this.elSkeletonPicker = document.getElementById('skeleton-picker')!;
    this.elPropAroma = document.getElementById('prop-aroma')!;
    this.elPropPolarity = document.getElementById('prop-polarity')!;
    this.elPropPolarityBar = document.getElementById('prop-polarity-bar')!;
    this.elPropSolubility = document.getElementById('prop-solubility')!;
    this.elPropHint = document.getElementById('prop-hint')!;
    this.elToast = document.getElementById('toast-banner')!;
    this.elTitleOverlay = document.getElementById('title-overlay')!;
    this.elStartBtn = document.getElementById('start-btn') as HTMLButtonElement;
    this.elUpgradesModal = document.getElementById('upgrades-modal')!;
    this.elUpgradeList = document.getElementById('upgrade-list')!;
    this.elGuideModal = document.getElementById('guide-modal')!;
    this.elMuteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
  }

  private bindEvents(): void {
    const startAction = () => {
      this.audio.unlock();
      this.elTitleOverlay.classList.add('hidden');
      this.scene.startGame();
      this.render();
    };

    this.elStartBtn.addEventListener('click', startAction);
    this.elTitleOverlay.addEventListener('click', (e) => {
      if (e.target === this.elTitleOverlay) startAction();
    });

    document.getElementById('btn-clear-beaker')?.addEventListener('click', () => {
      this.audio.unlock();
      this.scene.clearBeaker(this.scene.activeBeakerId);
    });

    document.getElementById('btn-stir-beaker')?.addEventListener('click', () => {
      this.audio.unlock();
      this.scene.stirActiveBeaker();
    });

    this.elFairBtn.addEventListener('click', () => {
      this.audio.unlock();
      if (this.scene.screen !== 'playing') return;
      if (!this.scene.fairActive) {
        this.scene.triggerAutumnFair();
      } else {
        this.showToast(`Autumn Harvest Fair active — ${Math.ceil(this.scene.fairTimeRemaining)}s left!`);
      }
    });

    document.getElementById('btn-upgrades')?.addEventListener('click', () => {
      this.audio.unlock();
      this.renderUpgradesModal();
      this.elUpgradesModal.classList.add('open');
    });
    document.getElementById('close-upgrades')?.addEventListener('click', () => {
      this.elUpgradesModal.classList.remove('open');
    });
    this.elUpgradesModal.addEventListener('click', (e) => {
      if (e.target === this.elUpgradesModal) this.elUpgradesModal.classList.remove('open');
    });

    document.getElementById('btn-guide')?.addEventListener('click', () => {
      this.audio.unlock();
      this.elGuideModal.classList.add('open');
    });
    document.getElementById('close-guide')?.addEventListener('click', () => {
      this.elGuideModal.classList.remove('open');
    });
    this.elGuideModal.addEventListener('click', (e) => {
      if (e.target === this.elGuideModal) this.elGuideModal.classList.remove('open');
    });

    this.elMuteBtn.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.elMuteBtn.textContent = muted ? 'Muted' : 'Sound On';
      persistSaveData(this.scene.getSaveSnapshot());
    });

    // Keyboard Enter/Space on title screen
    window.addEventListener('keydown', (e) => {
      if (this.scene.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startAction();
      } else if (e.key === 'Escape') {
        this.elUpgradesModal.classList.remove('open');
        this.elGuideModal.classList.remove('open');
      }
    });

    // Build carbon skeleton selector buttons once
    this.elSkeletonPicker.innerHTML = '';
    for (const skId of SKELETON_ORDER) {
      const sk = SKELETONS[skId];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'skel-btn';
      btn.dataset.skeleton = skId;
      btn.textContent = sk.shortLabel;
      btn.title = `${sk.name} (${sk.formula})`;
      btn.addEventListener('click', () => {
        this.audio.unlock();
        if (this.scene.screen !== 'playing') return;
        this.scene.setBeakerSkeleton(this.scene.activeBeakerId, skId as SkeletonId);
      });
      this.elSkeletonPicker.appendChild(btn);
    }
  }

  public showToast(message: string): void {
    this.elToast.textContent = message;
    this.elToast.classList.add('visible');
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.elToast.classList.remove('visible');
    }, 3400);
  }

  public render(): void {
    if (this.scene.screen === 'playing') {
      this.elTitleOverlay.classList.add('hidden');
    }

    this.elCoins.textContent = String(this.scene.coins);
    this.elRep.textContent = String(this.scene.reputation);
    this.elCrafted.textContent = String(this.scene.ordersCompleted);
    this.elMuteBtn.textContent = this.audio.isMuted() ? 'Muted' : 'Sound On';

    // Fair button
    if (this.scene.fairActive) {
      this.elFairBtn.classList.add('active');
      this.elFairLabel.textContent = `Harvest Fair ${Math.ceil(this.scene.fairTimeRemaining)}s`;
    } else {
      this.elFairBtn.classList.remove('active');
      this.elFairLabel.textContent = 'Start Autumn Fair';
    }

    // Affordable upgrade badge dot
    const canBuyBeaker =
      (this.scene.upgrades.beakerCount === 1 && this.scene.coins >= 60) ||
      (this.scene.upgrades.beakerCount === 2 && this.scene.coins >= 140);
    const canBuyStirrer =
      (this.scene.upgrades.stirrerLevel === 0 && this.scene.coins >= 50) ||
      (this.scene.upgrades.stirrerLevel === 1 && this.scene.coins >= 110);
    const canBuyInfuser =
      (this.scene.upgrades.infuserLevel === 0 && this.scene.coins >= 75) ||
      (this.scene.upgrades.infuserLevel === 1 && this.scene.coins >= 150);
    this.elUpgradeDot.classList.toggle('visible', canBuyBeaker || canBuyStirrer || canBuyInfuser);

    // Render Orders Rail
    this.elOrdersStatus.textContent = this.scene.fairActive ? 'Rush Active!' : `${this.scene.orders.length} Open`;
    this.elOrdersList.innerHTML = '';

    for (const order of this.scene.orders) {
      const rec = getRecipeById(order.recipeId);
      if (!rec) continue;
      const matchingBeaker = this.scene.beakers.find(
        (b) => b.unlocked && b.matchedRecipeId === order.recipeId
      );

      const card = document.createElement('div');
      card.className = `order-card${order.isRushOrder ? ' rush' : ''}${matchingBeaker ? ' ready' : ''}`;

      const totalReward = Math.round(
        (rec.rewardCoins + order.bonusCoins) * (1 + this.scene.upgrades.infuserLevel * 0.25)
      );

      let html = `
        <div class="order-top">
          <div class="order-scent">${rec.scentName}</div>
          <div class="order-reward">+${totalReward}c</div>
        </div>
        <div class="order-chem">${rec.chemicalName} · ${order.customerName}</div>
        <div class="order-hint">${rec.hint}</div>
      `;

      if (order.isRushOrder && order.maxTime > 0) {
        const pct = Math.max(0, Math.min(100, (order.timeRemaining / order.maxTime) * 100));
        html += `
          <div class="order-timer-track">
            <div class="order-timer-fill" style="width:${pct.toFixed(1)}%"></div>
          </div>
        `;
      }

      if (matchingBeaker) {
        html += `<div class="order-serve-tag">Tap to Serve (Beaker #${matchingBeaker.id + 1})</div>`;
      }

      card.innerHTML = html;
      if (matchingBeaker) {
        card.addEventListener('click', () => {
          this.audio.unlock();
          this.scene.serveOrder(order.uid, matchingBeaker.id);
        });
      }
      this.elOrdersList.appendChild(card);
    }

    // Render Right Inspector
    const active = this.scene.beakers[this.scene.activeBeakerId];
    if (active) {
      this.elBeakerLabel.textContent = `Beaker #${active.id + 1}`;
      if (active.separating) {
        this.elStability.textContent = `Separating ${Math.round(active.stability)}%`;
        this.elStability.style.color = '#c94c26';
      } else {
        this.elStability.textContent = 'Stable';
        this.elStability.style.color = '#3f6b4b';
      }

      const skBtns = this.elSkeletonPicker.querySelectorAll<HTMLButtonElement>('.skel-btn');
      skBtns.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.skeleton === active.skeletonId);
      });

      this.elPropAroma.textContent = active.aromaLabel;
      this.elPropPolarity.textContent = active.polarityLabel;
      this.elPropPolarityBar.style.width = `${active.polarityValue}%`;
      this.elPropSolubility.textContent = active.solubilityLabel;
      this.elPropHint.textContent = active.statusHint;
    }

    if (this.elUpgradesModal.classList.contains('open')) {
      this.renderUpgradesModal();
    }
  }

  private renderUpgradesModal(): void {
    const u = this.scene.upgrades;
    const beakerCost = u.beakerCount === 1 ? 60 : u.beakerCount === 2 ? 140 : null;
    const stirrerCost = u.stirrerLevel === 0 ? 50 : u.stirrerLevel === 1 ? 110 : null;
    const infuserCost = u.infuserLevel === 0 ? 75 : u.infuserLevel === 1 ? 150 : null;

    const rows: {
      key: 'beaker' | 'stirrer' | 'infuser';
      title: string;
      desc: string;
      cost: number | null;
      levelText: string;
    }[] = [
      {
        key: 'beaker',
        title: u.beakerCount < 3 ? `Extra Borosilicate Beaker #${u.beakerCount + 1}` : 'All 3 Beakers Unlocked',
        desc: 'Brew multiple organic scents simultaneously on your workbench.',
        cost: beakerCost,
        levelText: `${u.beakerCount} / 3`,
      },
      {
        key: 'stirrer',
        title: 'Turbo Brass Stirrer',
        desc: 'Restores more stability per swirl and rescues separating brews faster.',
        cost: stirrerCost,
        levelText: `Tier ${u.stirrerLevel + 1} / 3`,
      },
      {
        key: 'infuser',
        title: 'Aromatic Infuser Bell',
        desc: '+25% coin rewards per tier and calmer, slower-separating mixtures.',
        cost: infuserCost,
        levelText: `Tier ${u.infuserLevel + 1} / 3`,
      },
    ];

    this.elUpgradeList.innerHTML = '';
    for (const row of rows) {
      const div = document.createElement('div');
      div.className = 'upgrade-row';
      const canAfford = row.cost !== null && this.scene.coins >= row.cost;
      div.innerHTML = `
        <div class="upgrade-info">
          <h3>${row.title} <span style="font-size:12px;color:#5a4634;">(${row.levelText})</span></h3>
          <p>${row.desc}</p>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn-botanical${canAfford ? ' primary' : ''}`;
      if (row.cost === null) {
        btn.textContent = 'Maxed';
        btn.disabled = true;
        btn.style.opacity = '0.6';
      } else {
        btn.textContent = `${row.cost} Coins`;
        btn.disabled = !canAfford;
        if (!canAfford) btn.style.opacity = '0.6';
        btn.addEventListener('click', () => {
          this.scene.buyUpgrade(row.key);
          this.renderUpgradesModal();
        });
      }
      div.appendChild(btn);
      this.elUpgradeList.appendChild(div);
    }
  }
}
