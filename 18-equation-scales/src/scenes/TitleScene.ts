import Phaser from 'phaser';
import { SaveData } from '../types';
import { DEFAULT_SAVE, isCoarsePointer } from '../platform';
import { audio } from '../audio';
import { updateWindowGameState } from '../main';

export class TitleScene extends Phaser.Scene {
  private rootGroup: Phaser.GameObjects.GameObject[] = [];
  private bgImage?: Phaser.GameObjects.Image;
  private pedestal?: Phaser.GameObjects.Image;
  private leftPan?: Phaser.GameObjects.Container;
  private rightPan?: Phaser.GameObjects.Container;
  private beamGfx?: Phaser.GameObjects.Graphics;
  private operator?: Phaser.GameObjects.Image;
  private generator?: Phaser.GameObjects.Image;
  private genGlow?: Phaser.GameObjects.Image;
  private titleContainer?: Phaser.GameObjects.Container;
  private startBtn?: Phaser.GameObjects.Container;
  private swayTime = 0;
  private starting = false;

  // Cached layout anchors for live sway
  private fulcrumX = 640;
  private fulcrumY = 390;
  private armHalfLen = 180;
  private panScale = 0.65;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this.starting = false;
    this.swayTime = 0;
  }

  public create(): void {
    this.starting = false;
    this.rootGroup = [];

    const save = (this.registry.get('saveData') as SaveData | undefined) ?? DEFAULT_SAVE;

    updateWindowGameState({
      screen: 'title',
      score: 0,
      streak: 0,
      bestStreak: save.bestStreak,
      unlockedPins: [...save.unlockedPins],
    });

    // Background
    this.bgImage = this.add.image(0, 0, 'lab_bg').setOrigin(0.5);

    // Subtle warm vignette for title contrast
    const dim = this.add.rectangle(0, 0, 2000, 1200, 0x120d0a, 0.34).setOrigin(0.5);
    this.rootGroup.push(dim);

    // Live animated laboratory props behind title
    this.operator = this.add.image(0, 0, 'operator').setOrigin(0.5, 1);
    this.genGlow = this.add
      .image(0, 0, 'fx_glow')
      .setOrigin(0.5)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.55);
    this.generator = this.add.image(0, 0, 'generator').setOrigin(0.5, 1);

    this.beamGfx = this.add.graphics();
    this.pedestal = this.add.image(0, 0, 'scale_pedestal').setOrigin(0.5, 1);

    this.leftPan = this.createPreviewPan(['H', 'H', 'O', 'O']);
    this.rightPan = this.createPreviewPan(['H', 'O', 'H']);

    // Title Plaque & Start CTA
    this.titleContainer = this.add.container(0, 0);

    const plaqueBg = this.add.graphics();
    plaqueBg.fillStyle(0x1b1511, 0.92);
    plaqueBg.fillRoundedRect(-290, -86, 580, 168, 16);
    plaqueBg.lineStyle(4, 0xd4a24c, 1);
    plaqueBg.strokeRoundedRect(-290, -86, 580, 168, 16);
    plaqueBg.lineStyle(1.5, 0x6b4c1e, 0.9);
    plaqueBg.strokeRoundedRect(-281, -77, 562, 150, 11);

    // Corner rivets
    const rivets = [
      [-272, -68],
      [272, -68],
      [-272, 64],
      [272, 64],
    ];
    for (const [rx, ry] of rivets) {
      plaqueBg.fillStyle(0xe5b962, 1);
      plaqueBg.fillCircle(rx, ry, 5);
      plaqueBg.lineStyle(1.5, 0x2e2115, 1);
      plaqueBg.strokeCircle(rx, ry, 5);
    }

    const mainTitle = this.add
      .text(0, -42, 'EQUATION SCALES', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '46px',
        color: '#fce29f',
        stroke: '#26180d',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const subTitle = this.add
      .text(0, 6, 'NOT ONE ATOM LOST', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '20px',
        color: '#f5b942',
        letterSpacing: 3,
      })
      .setOrigin(0.5);

    const tagline = this.add
      .text(0, 46, 'Dial integer coefficients — never subscripts — until every atom balances', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#e5d5bc',
      })
      .setOrigin(0.5);

    this.titleContainer.add([plaqueBg, mainTitle, subTitle, tagline]);

    // Tactile Brass Start Button
    this.startBtn = this.add.container(0, 0);
    const btnW = 280;
    const btnH = 62;
    const btnBg = this.add.graphics();
    const drawBtn = (hover: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(hover ? 0xf6c453 : 0xd99b2e, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 14);
      btnBg.lineStyle(3.5, hover ? 0xfff3c4 : 0x452c10, 1);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 14);
      btnBg.fillStyle(0xffffff, hover ? 0.22 : 0.12);
      btnBg.fillRoundedRect(-btnW / 2 + 6, -btnH / 2 + 5, btnW - 12, btnH * 0.4, 8);
    };
    drawBtn(false);

    const btnLabel = this.add
      .text(0, 0, 'START REACTOR', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '25px',
        color: '#1f1308',
      })
      .setOrigin(0.5);

    const hintText = this.add
      .text(
        0,
        52,
        isCoarsePointer()
          ? 'Tap brass dials to balance • Tap catalyst vials for 2× boost'
          : 'Click or scroll brass dials • Click catalyst vials for 2× boost',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '14px',
          color: '#e7d8c1',
          backgroundColor: 'rgba(22, 16, 12, 0.72)',
          padding: { x: 12, y: 5 },
        }
      )
      .setOrigin(0.5);

    this.startBtn.add([btnBg, btnLabel, hintText]);

    const hitZone = this.add
      .zone(0, 0, btnW + 20, btnH + 16)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.startBtn.add(hitZone);

    hitZone.on('pointerover', () => {
      drawBtn(true);
      this.tweens.add({ targets: this.startBtn, scaleX: 1.04, scaleY: 1.04, duration: 100 });
    });
    hitZone.on('pointerout', () => {
      drawBtn(false);
      this.tweens.add({ targets: this.startBtn, scaleX: 1, scaleY: 1, duration: 100 });
    });
    hitZone.on('pointerdown', () => this.launchGame());

    // Best record badge if returning player
    if (save.highScore > 0 || save.unlockedPins.length > 0) {
      const statsText = this.add
        .text(
          0,
          92,
          `BEST SCORE: ${save.highScore}   •   BEST STREAK: ${save.bestStreak}   •   PINS: ${save.unlockedPins.length}/4`,
          {
            fontFamily: 'SpaceMono, monospace',
            fontSize: '13px',
            color: '#f5d799',
            backgroundColor: 'rgba(26, 19, 14, 0.82)',
            padding: { x: 12, y: 5 },
          }
        )
        .setOrigin(0.5);
      this.startBtn.add(statsText);
    }

    // Keyboard start
    this.input.keyboard?.on('keydown-ENTER', () => this.launchGame());
    this.input.keyboard?.on('keydown-SPACE', () => this.launchGame());

    // Responsive layout
    this.layoutScene(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });
  }

  private createPreviewPan(atoms: string[]): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const back = this.add.image(0, 0, 'scale_pan_back').setOrigin(0.5, 0.56);
    c.add(back);

    const offsets = [
      [-42, -32],
      [0, -54],
      [40, -30],
      [-6, -16],
    ];
    atoms.forEach((sym, i) => {
      const [ox, oy] = offsets[i % offsets.length];
      const sp = this.add.image(ox, oy, `atom_${sym}`).setScale(0.68);
      c.add(sp);
    });

    const front = this.add.image(0, 0, 'scale_dome_front').setOrigin(0.5, 0.56);
    c.add(front);
    return c;
  }

  private layoutScene(width: number, height: number): void {
    const cx = width * 0.5;
    const cy = height * 0.5;

    if (this.bgImage) {
      const scaleX = width / this.bgImage.width;
      const scaleY = height / this.bgImage.height;
      const s = Math.max(scaleX, scaleY);
      this.bgImage.setPosition(cx, cy).setScale(s);
    }

    for (const obj of this.rootGroup) {
      if (obj instanceof Phaser.GameObjects.Rectangle) {
        obj.setPosition(cx, cy).setSize(width, height);
      }
    }

    const benchY = height * 0.88;
    const uiScale = Math.min(width / 1280, height / 720, 1.12);
    const compact = height < 460;

    if (this.operator) {
      this.operator.setPosition(width * 0.13, benchY).setScale(Math.max(0.45, uiScale * 0.85));
    }
    if (this.generator && this.genGlow) {
      const gx = width * 0.87;
      const gs = Math.max(0.45, uiScale * 0.78);
      this.generator.setPosition(gx, benchY).setScale(gs);
      this.genGlow.setPosition(gx, benchY - 295 * gs).setScale(gs * 1.45);
    }

    const pedScale = Math.max(0.42, uiScale * 0.74);
    if (this.pedestal) {
      this.pedestal.setPosition(cx, benchY).setScale(pedScale);
    }

    this.fulcrumX = cx;
    this.fulcrumY = benchY - 260 * pedScale;
    this.armHalfLen = Math.min(width * 0.2, 220 * uiScale);
    this.panScale = Math.max(0.36, uiScale * 0.68);

    if (this.leftPan) this.leftPan.setScale(this.panScale);
    if (this.rightPan) this.rightPan.setScale(this.panScale);

    if (this.titleContainer) {
      const tScale = Math.min(1, (width - 40) / 620, compact ? 0.64 : height / 680);
      this.titleContainer.setPosition(cx, compact ? height * 0.24 : height * 0.23).setScale(tScale);
    }

    if (this.startBtn) {
      const bScale = Math.min(1, (width - 40) / 360, compact ? 0.76 : 1);
      this.startBtn.setPosition(cx, compact ? height * 0.76 : height * 0.77).setScale(bScale);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.swayTime += dt;

    const angle = Math.sin(this.swayTime * 1.25) * 0.085;
    const dx = Math.cos(angle) * this.armHalfLen;
    const dy = Math.sin(angle) * this.armHalfLen;

    if (this.beamGfx) {
      this.beamGfx.clear();
      this.beamGfx.lineStyle(12, 0x3b2612, 1);
      this.beamGfx.lineBetween(
        this.fulcrumX - dx,
        this.fulcrumY - dy,
        this.fulcrumX + dx,
        this.fulcrumY + dy
      );
      this.beamGfx.lineStyle(7, 0xd8a248, 1);
      this.beamGfx.lineBetween(
        this.fulcrumX - dx,
        this.fulcrumY - dy,
        this.fulcrumX + dx,
        this.fulcrumY + dy
      );
    }

    if (this.leftPan) {
      this.leftPan.setPosition(this.fulcrumX - dx, this.fulcrumY - dy - 26 * this.panScale);
    }
    if (this.rightPan) {
      this.rightPan.setPosition(this.fulcrumX + dx, this.fulcrumY + dy - 26 * this.panScale);
    }
    if (this.genGlow) {
      this.genGlow.setAlpha(0.45 + 0.15 * Math.sin(this.swayTime * 2.6));
    }
  }

  private launchGame(): void {
    if (this.starting) return;
    this.starting = true;
    audio.unlockAndStartBgm(this);
    audio.play(this, 'ui_click', 0.7);
    this.scene.start('GameScene');
  }
}
