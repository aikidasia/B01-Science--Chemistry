import Phaser from 'phaser';
import { cafeAudio } from '../audio';
import { DEFAULT_SAVE, persistSaveData } from '../platform';
import { SaveData } from '../types';

export class TitleScene extends Phaser.Scene {
  private _starting = false;
  private bg!: Phaser.GameObjects.Image;
  private vignette!: Phaser.GameObjects.Rectangle;
  private cardContainer!: Phaser.GameObjects.Container;
  private baristaImg!: Phaser.GameObjects.Image;
  private jarSprites: Phaser.GameObjects.Sprite[] = [];
  private sparkles: { gfx: Phaser.GameObjects.Arc; vx: number; vy: number; phase: number }[] = [];
  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'TitleScene' });
  }

  create(): void {
    this._starting = false;
    this.sparkles = [];
    this.jarSprites = [];

    const save: SaveData = this.registry.get('save') || structuredClone(DEFAULT_SAVE);

    this.bg = this.add.image(0, 0, 'cafe_bg').setOrigin(0.5);
    this.vignette = this.add.rectangle(0, 0, 100, 100, 0x160d08, 0.56).setOrigin(0.5);

    // Floating warm crystal dust sparkles
    const colors = [0xffb84d, 0x6ce5ff, 0xff9080, 0xfff0c2];
    for (let i = 0; i < 22; i++) {
      const arc = this.add.circle(
        Phaser.Math.Between(40, Math.max(200, this.scale.width - 40)),
        Phaser.Math.Between(40, Math.max(200, this.scale.height - 40)),
        Phaser.Math.Between(2, 4),
        colors[i % colors.length],
        0.55
      );
      this.sparkles.push({
        gfx: arc,
        vx: Phaser.Math.FloatBetween(-8, 8),
        vy: Phaser.Math.FloatBetween(-16, -6),
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.cardContainer = this.add.container(0, 0);

    // Warm walnut & brass main title frame
    const panelW = 660;
    const panelH = 380;
    const outerFrame = this.add
      .rectangle(0, 0, panelW + 10, panelH + 10, 0xd4a45a, 0.95)
      .setOrigin(0.5);
    const innerBg = this.add
      .rectangle(0, 0, panelW, panelH, 0x24160e, 0.94)
      .setOrigin(0.5)
      .setStrokeStyle(2, 0x8d6332);

    this.baristaImg = this.add
      .image(-215, 22, 'barista')
      .setOrigin(0.5)
      .setScale(0.84);

    // Three tiny shimmering jars below barista
    for (let i = 0; i < 3; i++) {
      const jar = this.add
        .sprite(-265 + i * 50, 132, 'jars', i)
        .setOrigin(0.5)
        .setScale(0.24);
      this.jarSprites.push(jar);
    }

    const titleText = this.add
      .text(85, -124, 'Solubility Curve Café', {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '42px',
        color: '#fce6b8',
        stroke: '#3c210f',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const subText = this.add
      .text(85, -76, 'Brew crystal rock candy & specialty tonics on a live solubility curve', {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '15px',
        color: '#e6c99b',
        align: 'center',
        wordWrap: { width: 410 },
      })
      .setOrigin(0.5);

    // 3 concise chemistry state legend chips
    const legendItems = [
      { label: 'Below Curve  →  Smooth Unsaturated Tonic', color: '#8cd9ff' },
      { label: 'On Curve       →  Saturated Equilibrium Crystals', color: '#ffd470' },
      { label: 'Slow-Cool Above →  Supersaturated Rock Candy!', color: '#ff9de2' },
    ];
    const legendObjs: Phaser.GameObjects.GameObject[] = [];
    legendItems.forEach((item, idx) => {
      const y = -22 + idx * 34;
      const chipBg = this.add
        .rectangle(85, y, 404, 28, 0x352216, 0.95)
        .setStrokeStyle(1, 0x7a542d);
      const chipTxt = this.add
        .text(85, y, item.label, {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '14px',
          color: item.color,
        })
        .setOrigin(0.5);
      legendObjs.push(chipBg, chipTxt);
    });

    // Primary Start CTA button
    const btnLabel = save.shift > 1 ? `Continue Shift ${save.shift}` : 'Open Café';
    const startBtnBg = this.add
      .rectangle(85, 108, 250, 54, 0xd98a2b)
      .setStrokeStyle(3, 0xffe49e)
      .setInteractive({ useHandCursor: true });
    const startBtnTxt = this.add
      .text(85, 108, btnLabel, {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '25px',
        color: '#221206',
      })
      .setOrigin(0.5);

    startBtnBg.on('pointerover', () => {
      startBtnBg.setFillStyle(0xf0a13a);
      startBtnBg.setScale(1.03);
      startBtnTxt.setScale(1.03);
    });
    startBtnBg.on('pointerout', () => {
      startBtnBg.setFillStyle(0xd98a2b);
      startBtnBg.setScale(1);
      startBtnTxt.setScale(1);
    });
    startBtnBg.on('pointerdown', () => {
      this.startCafe();
    });

    this.cardContainer.add([
      outerFrame,
      innerBg,
      this.baristaImg,
      ...this.jarSprites,
      titleText,
      subText,
      ...legendObjs,
      startBtnBg,
      startBtnTxt,
    ]);

    if (save.shift > 1 || save.coins > 0) {
      const resetTxt = this.add
        .text(85, 154, 'New Game (Reset Progress)', {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '13px',
          color: '#cbb08a',
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });
      resetTxt.on('pointerover', () => resetTxt.setColor('#ffe5b4'));
      resetTxt.on('pointerout', () => resetTxt.setColor('#cbb08a'));
      resetTxt.on('pointerdown', () => {
        const fresh = structuredClone(DEFAULT_SAVE);
        fresh.muted = save.muted;
        this.registry.set('save', fresh);
        persistSaveData(fresh);
        this.startCafe();
      });
      this.cardContainer.add(resetTxt);
    }

    // Keyboard shortcut to start immediately
    this.input.keyboard?.on('keydown-ENTER', () => this.startCafe());
    this.input.keyboard?.on('keydown-SPACE', () => this.startCafe());

    this.relayout(this.scale.width, this.scale.height);
    this.resizeHandler = () => this.relayout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    if (window.game) {
      window.game.state.screen = 'title';
      window.game.state.shift = save.shift;
      window.game.state.coins = save.coins;
    }
  }

  private startCafe(): void {
    if (this._starting) return;
    this._starting = true;
    cafeAudio.unlockAndStartBgm(this);
    cafeAudio.playSfx(this, 'sfx_click', 0.6);
    this.scene.start('CafeScene');
  }

  private relayout(w: number, h: number): void {
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
    this.vignette.setPosition(w / 2, h / 2).setSize(w, h);

    const cardScale = Math.min((w - 32) / 690, (h - 32) / 410, 1.15);
    this.cardContainer.setPosition(w / 2, h / 2).setScale(cardScale);
  }

  update(_time: number, delta: number): void {
    const dt = delta / 1000;
    const w = this.scale.width;
    const h = this.scale.height;

    for (const s of this.sparkles) {
      s.phase += dt * 2.2;
      s.gfx.x += s.vx * dt;
      s.gfx.y += s.vy * dt;
      s.gfx.setAlpha(0.28 + 0.35 * (0.5 + 0.5 * Math.sin(s.phase)));
      if (s.gfx.y < -10) {
        s.gfx.y = h + 10;
        s.gfx.x = Phaser.Math.Between(20, Math.max(100, w - 20));
      }
    }
  }
}
