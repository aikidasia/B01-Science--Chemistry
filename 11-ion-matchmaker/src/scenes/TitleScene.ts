import Phaser from 'phaser';
import { soundManager } from '../audio';
import { MINERAL_EXHIBITS } from '../data/chemistry';
import { SaveState } from '../types';

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private pad!: Phaser.GameObjects.Image;
  private matchmaker!: Phaser.GameObjects.Sprite;
  private wandGlow!: Phaser.GameObjects.Image;
  private arcGfx!: Phaser.GameObjects.Graphics;
  private floatingIons: Array<{
    container: Phaser.GameObjects.Container;
    baseAngle: number;
    radius: number;
    speed: number;
  }> = [];
  private titleGroup!: Phaser.GameObjects.Container;
  private titleText!: Phaser.GameObjects.Text;
  private subtitleText!: Phaser.GameObjects.Text;
  private playBtn!: Phaser.GameObjects.Container;
  private playBtnBg!: Phaser.GameObjects.Graphics;
  private playBtnLabel!: Phaser.GameObjects.Text;
  private badgeText!: Phaser.GameObjects.Text;
  private started = false;
  private elapsed = 0;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this.started = false;
    this.elapsed = 0;
    this.floatingIons = [];
  }

  public create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.bg = this.add.image(w / 2, h / 2, 'crystal_floor').setDepth(0);
    // Subtle dark radial vignette overlay for crystal clarity
    this.arcGfx = this.add.graphics().setDepth(4);

    this.pad = this.add.image(w / 2, h * 0.56, 'crystal_pad').setDepth(2).setAlpha(0.92);

    // Floating showcase ion badges orbiting the pad
    const showcase = [
      { label: 'Na⁺', kind: 'cation' as const },
      { label: 'Cl⁻', kind: 'anion' as const },
      { label: 'Ca²⁺', kind: 'cation' as const },
      { label: 'O²⁻', kind: 'anion' as const },
      { label: 'Al³⁺', kind: 'cation' as const },
      { label: 'N³⁻', kind: 'anion' as const },
    ];

    showcase.forEach((item, idx) => {
      const c = this.add.container(w / 2, h / 2).setDepth(5);
      const gem = this.add
        .image(0, 0, item.kind === 'cation' ? 'cation_gem' : 'anion_gem')
        .setDisplaySize(64, 64);
      const badge = this.add
        .text(0, 1, item.label, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '21px',
          color: '#ffffff',
          stroke: '#120826',
          strokeThickness: 5,
        })
        .setOrigin(0.5);
      c.add([gem, badge]);
      this.floatingIons.push({
        container: c,
        baseAngle: (idx / showcase.length) * Math.PI * 2,
        radius: 170,
        speed: 0.45,
      });
    });

    this.wandGlow = this.add
      .image(w / 2, h / 2, 'spark_dot')
      .setDepth(6)
      .setTint(0x7df9ff)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.85);

    this.matchmaker = this.add
      .sprite(w / 2, h * 0.54, 'matchmaker_idle', 0)
      .setDepth(7)
      .play('matchmaker_hover');

    // Title & CTA container
    this.titleGroup = this.add.container(w / 2, h / 2).setDepth(12);

    this.titleText = this.add
      .text(0, 0, 'ION MATCHMAKER', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '54px',
        color: '#ffe58f',
        stroke: '#1b0d38',
        strokeThickness: 10,
        shadow: { offsetX: 0, offsetY: 5, color: '#090414', blur: 10, fill: true },
      })
      .setOrigin(0.5);

    this.subtitleText = this.add
      .text(0, 0, 'Balance Cations (+) & Anions (−) to Zero Charge', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '18px',
        color: '#e5dcff',
        stroke: '#120826',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const save = this.registry.get('saveState') as SaveState | undefined;
    const unlocked = save?.unlockedExhibits?.length ?? 0;
    const gems = save?.gems ?? 0;
    this.badgeText = this.add
      .text(
        0,
        0,
        unlocked > 0 || gems > 0
          ? `◆ ${gems} Gems  ·  ${unlocked}/${MINERAL_EXHIBITS.length} Mineral Exhibits`
          : 'Synthesize Neutral Compounds · Unlock Rare Mineral Exhibits',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '14px',
          color: '#8eeeff',
          stroke: '#100722',
          strokeThickness: 4,
        }
      )
      .setOrigin(0.5);

    // Tactile Jewel Play Button
    this.playBtn = this.add.container(0, 0);
    this.playBtnBg = this.add.graphics();
    this.drawPlayButton(false);
    this.playBtnLabel = this.add
      .text(0, 0, 'PLAY', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '28px',
        color: '#1f1005',
      })
      .setOrigin(0.5);
    this.playBtn.add([this.playBtnBg, this.playBtnLabel]);
    this.playBtn.setSize(220, 62);
    this.playBtn.setInteractive({ useHandCursor: true });

    this.playBtn.on('pointerover', () => {
      this.drawPlayButton(true);
      this.playBtn.setScale(1.05);
    });
    this.playBtn.on('pointerout', () => {
      this.drawPlayButton(false);
      this.playBtn.setScale(1);
    });
    this.playBtn.on('pointerdown', () => {
      this.startGame();
    });

    this.titleGroup.add([this.titleText, this.subtitleText, this.playBtn, this.badgeText]);

    // Also allow Enter/Space to start
    this.input.keyboard?.on('keydown-ENTER', () => this.startGame());
    this.input.keyboard?.on('keydown-SPACE', () => this.startGame());

    this.layout(w, h);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    this.syncWindowState();
  }

  private drawPlayButton(hover: boolean): void {
    const g = this.playBtnBg;
    g.clear();
    const w = 220;
    const h = 62;
    g.fillStyle(hover ? 0xffe066 : 0xffc83d, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
    g.lineStyle(3, 0xfff5c2, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
    g.fillStyle(0xffffff, 0.25);
    g.fillRoundedRect(-w / 2 + 8, -h / 2 + 5, w - 16, h * 0.38, 10);
  }

  private startGame(): void {
    if (this.started) return;
    this.started = true;
    soundManager.unlockAndStartBgm();
    soundManager.play('click');
    this.scene.start('PlayScene');
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    const compact = h < 480 || w < 560;
    const padSize = Math.min(w * 0.42, h * (compact ? 0.44 : 0.46), 310);
    const centerY = compact ? h * 0.49 : h * 0.51;
    this.pad.setPosition(w / 2, centerY).setDisplaySize(padSize, padSize);

    const mmScale = (padSize * 0.72) / 512;
    this.matchmaker.setPosition(w / 2, centerY - padSize * 0.03).setScale(mmScale);
    this.wandGlow.setPosition(
      this.matchmaker.x - padSize * 0.16,
      this.matchmaker.y - padSize * 0.04
    );
    this.wandGlow.setDisplaySize(padSize * 0.22, padSize * 0.22);

    const orbitR = padSize * (compact ? 0.58 : 0.62);
    const ionScale = Math.max(0.62, Math.min(1.02, padSize / 290));
    for (const fi of this.floatingIons) {
      fi.radius = orbitR;
      fi.container.setScale(ionScale);
    }

    this.titleGroup.setPosition(w / 2, 0);
    const titleSize = compact ? Math.max(26, Math.min(36, w * 0.055)) : Math.max(38, Math.min(58, w * 0.055));
    this.titleText.setFontSize(titleSize);
    this.titleText.setPosition(0, compact ? h * 0.1 : h * 0.13);

    this.subtitleText.setFontSize(compact ? 13 : 18);
    this.subtitleText.setWordWrapWidth(w - 40);
    this.subtitleText.setPosition(0, this.titleText.y + (compact ? 38 : 48));

    this.playBtn.setPosition(0, compact ? h * 0.84 : h * 0.84);
    this.playBtn.setScale(compact ? 0.82 : 1);

    this.badgeText.setFontSize(compact ? 11 : 14);
    this.badgeText.setPosition(0, this.playBtn.y + (compact ? 32 : 48));
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsed += dt;

    const cx = this.pad.x;
    const cy = this.pad.y;

    this.pad.rotation = Math.sin(this.elapsed * 0.4) * 0.06;

    for (const fi of this.floatingIons) {
      const a = fi.baseAngle + this.elapsed * fi.speed;
      fi.container.setPosition(cx + Math.cos(a) * fi.radius, cy + Math.sin(a) * fi.radius * 0.72);
    }

    const glowPulse = 0.65 + 0.35 * Math.sin(this.elapsed * 4.5);
    this.wandGlow.setAlpha(glowPulse);

    // Subtle electrostatic shimmer arcs between opposite-charged showcase ions
    this.arcGfx.clear();
    for (let i = 0; i < this.floatingIons.length; i += 2) {
      const a = this.floatingIons[i].container;
      const b = this.floatingIons[i + 1].container;
      this.arcGfx.lineStyle(2, 0x99f2ff, 0.25 + 0.15 * Math.sin(this.elapsed * 5 + i));
      this.arcGfx.beginPath();
      this.arcGfx.moveTo(a.x, a.y);
      const midX = (a.x + b.x) / 2 + Math.sin(this.elapsed * 12 + i) * 10;
      const midY = (a.y + b.y) / 2 + Math.cos(this.elapsed * 11 + i) * 10;
      this.arcGfx.lineTo(midX, midY);
      this.arcGfx.lineTo(b.x, b.y);
      this.arcGfx.strokePath();
    }
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const save = this.registry.get('saveState') as SaveState | undefined;
    window.game.state = {
      screen: 'title',
      score: 0,
      gems: save?.gems ?? 0,
      streak: 0,
      netCharge: 0,
      padCount: 0,
      unlockedCount: save?.unlockedExhibits?.length ?? 0,
      galleryOpen: false,
      targetFormula: '',
      lives: 3,
      player: { x: Math.round(this.matchmaker.x), y: Math.round(this.matchmaker.y) },
    };
  }
}
