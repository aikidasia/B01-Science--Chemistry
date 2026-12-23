import Phaser from 'phaser';
import { cafeAudio } from '../audio';
import { UPGRADES } from '../chemistry';
import { DEFAULT_SAVE, hapticTap, persistSaveData } from '../platform';
import { SaveData, ShiftSummary, UpgradeId } from '../types';

export class ShopScene extends Phaser.Scene {
  private _continuing = false;
  private bg!: Phaser.GameObjects.Image;
  private vignette!: Phaser.GameObjects.Rectangle;
  private rootContainer!: Phaser.GameObjects.Container;
  private summary!: ShiftSummary;
  private save!: SaveData;
  private walletText!: Phaser.GameObjects.Text;
  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'ShopScene' });
  }

  init(data?: { summary?: ShiftSummary }): void {
    this._continuing = false;
    this.save = this.registry.get('save') || structuredClone(DEFAULT_SAVE);
    this.summary = data?.summary || {
      shift: this.save.shift,
      ordersServed: 0,
      vipsServed: 0,
      spillsCreated: 0,
      spillsCleaned: 0,
      coinsEarned: 0,
      totalCoins: this.save.coins,
    };
  }

  create(): void {
    this.bg = this.add.image(0, 0, 'cafe_bg').setOrigin(0.5);
    this.vignette = this.add.rectangle(0, 0, 100, 100, 0x160d08, 0.72).setOrigin(0.5);
    this.rootContainer = this.add.container(0, 0);

    this.buildShopUI();

    this.relayout(this.scale.width, this.scale.height);
    this.resizeHandler = () => this.relayout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    if (window.game) {
      window.game.state.screen = 'shop';
      window.game.state.coins = this.save.coins;
      window.game.state.shift = this.save.shift;
    }
  }

  private buildShopUI(): void {
    this.rootContainer.removeAll(true);

    const panelW = 780;
    const panelH = 470;
    const outer = this.add.rectangle(0, 0, panelW + 10, panelH + 10, 0xd4a45a, 0.96);
    const inner = this.add
      .rectangle(0, 0, panelW, panelH, 0x23150d, 0.96)
      .setStrokeStyle(2, 0x8a5e2f);

    const header = this.add
      .text(0, -198, `Shift ${this.summary.shift} Complete — Confectioner's Shop`, {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '30px',
        color: '#fce6b8',
      })
      .setOrigin(0.5);

    const statsBar = this.add
      .rectangle(0, -152, 720, 38, 0x352216, 0.95)
      .setStrokeStyle(1, 0x845d32);

    const statsText = this.add
      .text(
        -120,
        -152,
        `Served: ${this.summary.ordersServed}   |   VIPs: ${this.summary.vipsServed}   |   Shift Tips: +${this.summary.coinsEarned}g`,
        {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '15px',
          color: '#f3d8a7',
        }
      )
      .setOrigin(0.5);

    this.walletText = this.add
      .text(260, -152, `Wallet: ${this.save.coins} coins`, {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '18px',
        color: '#ffd25a',
      })
      .setOrigin(0.5);

    this.rootContainer.add([outer, inner, header, statsBar, statsText, this.walletText]);

    // 2x2 upgrade cards
    UPGRADES.forEach((upg, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = col === 0 ? -182 : 182;
      const cy = row === 0 ? -52 : 66;
      const owned = this.save.upgrades[upg.id];
      const canAfford = this.save.coins >= upg.cost && !owned;

      const card = this.add
        .rectangle(cx, cy, 344, 102, owned ? 0x263524 : 0x321f14, 0.98)
        .setStrokeStyle(2, owned ? 0x74c67a : canAfford ? 0xe0aa56 : 0x6b4b2a);

      const badgeBg = this.add
        .rectangle(cx - 128, cy - 26, 66, 24, owned ? 0x3f7a44 : 0x5c3a1e)
        .setStrokeStyle(1, owned ? 0x9ef0a4 : 0xd4a45a);
      const badgeTxt = this.add
        .text(cx - 128, cy - 26, upg.badge, {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '12px',
          color: '#fff0cc',
        })
        .setOrigin(0.5);

      const nameTxt = this.add
        .text(cx - 86, cy - 26, upg.name, {
          fontFamily: 'SpectralTitle, Georgia, serif',
          fontSize: '19px',
          color: '#fce6b8',
        })
        .setOrigin(0, 0.5);

      const descTxt = this.add
        .text(cx - 158, cy + 12, upg.description, {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '13px',
          color: '#d9be94',
          wordWrap: { width: 222 },
        })
        .setOrigin(0, 0.5);

      const buyBtn = this.add
        .rectangle(
          cx + 116,
          cy + 14,
          94,
          40,
          owned ? 0x355939 : canAfford ? 0xd98a2b : 0x4b382a
        )
        .setStrokeStyle(2, owned ? 0x8be291 : canAfford ? 0xffe096 : 0x755943);

      const buyLabel = this.add
        .text(cx + 116, cy + 14, owned ? 'OWNED' : `${upg.cost} 🪙`, {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '15px',
          color: owned ? '#c6f8c9' : canAfford ? '#211206' : '#9c8672',
        })
        .setOrigin(0.5);

      if (canAfford) {
        buyBtn.setInteractive({ useHandCursor: true });
        buyBtn.on('pointerover', () => buyBtn.setFillStyle(0xf0a13a));
        buyBtn.on('pointerout', () => buyBtn.setFillStyle(0xd98a2b));
        buyBtn.on('pointerdown', () => this.purchaseUpgrade(upg.id, upg.cost));
      }

      this.rootContainer.add([card, badgeBg, badgeTxt, nameTxt, descTxt, buyBtn, buyLabel]);
    });

    // Next Shift CTA
    const nextShiftNum = this.summary.shift + 1;
    const nextBtn = this.add
      .rectangle(0, 180, 270, 52, 0x3e9b5c)
      .setStrokeStyle(3, 0xbcf5cc)
      .setInteractive({ useHandCursor: true });
    const nextTxt = this.add
      .text(0, 180, `Start Shift ${nextShiftNum}`, {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '24px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    nextBtn.on('pointerover', () => nextBtn.setFillStyle(0x4cb56d));
    nextBtn.on('pointerout', () => nextBtn.setFillStyle(0x3e9b5c));
    nextBtn.on('pointerdown', () => {
      if (this._continuing) return;
      this._continuing = true;
      cafeAudio.playSfx(this, 'sfx_click', 0.6);
      this.save.shift = nextShiftNum;
      this.registry.set('save', this.save);
      persistSaveData(this.save);
      this.scene.start('CafeScene');
    });

    this.rootContainer.add([nextBtn, nextTxt]);
  }

  private purchaseUpgrade(id: UpgradeId, cost: number): void {
    if (this.save.upgrades[id] || this.save.coins < cost) return;
    this.save.coins -= cost;
    this.save.upgrades[id] = true;
    this.registry.set('save', this.save);
    persistSaveData(this.save);
    cafeAudio.playSfx(this, 'sfx_serve_good', 0.6);
    hapticTap(16);
    if (window.game) {
      window.game.state.coins = this.save.coins;
    }
    this.buildShopUI();
  }

  private relayout(w: number, h: number): void {
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
    this.vignette.setPosition(w / 2, h / 2).setSize(w, h);

    const s = Math.min((w - 28) / 810, (h - 28) / 500, 1.12);
    this.rootContainer.setPosition(w / 2, h / 2).setScale(s);
  }
}
