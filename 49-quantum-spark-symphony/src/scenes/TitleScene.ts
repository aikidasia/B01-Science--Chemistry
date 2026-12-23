import Phaser from 'phaser';
import { audio } from '../audio';
import { METAL_SALTS } from '../chemistry';
import { getCachedSave, hidePlatformGamepad } from '../platform';
import { syncWindowGameState } from '../stateBridge';

interface AmbientSpark {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export class TitleScene extends Phaser.Scene {
  private bgTile!: Phaser.GameObjects.TileSprite;
  private barge!: Phaser.GameObjects.Image;
  private pyro!: Phaser.GameObjects.Sprite;
  private mortar!: Phaser.GameObjects.Image;
  private titleGroup!: Phaser.GameObjects.Container;
  private startBtn!: Phaser.GameObjects.Container;
  private startBtnBg!: Phaser.GameObjects.Graphics;
  private startBtnLabel!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;
  private subtitleText!: Phaser.GameObjects.Text;
  private badgeText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private spectrumBar!: Phaser.GameObjects.Graphics;

  private ambientSparks: AmbientSpark[] = [];
  private nextAmbientBurst = 0.6;
  private elapsed = 0;
  private _starting = false;
  private resizeHandler?: () => void;

  constructor() {
    super('TitleScene');
  }

  public init(): void {
    this._starting = false;
    this.ambientSparks = [];
    this.nextAmbientBurst = 0.5;
    this.elapsed = 0;
  }

  public create(): void {
    hidePlatformGamepad();

    this.bgTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, 'midnight_harbor');
    this.bgTile.setOrigin(0, 0);

    // Subtle dark gradient veil behind title text only (keeps sky vivid)
    this.barge = this.add.image(0, 0, 'barge_deck').setOrigin(0.5, 0.85);
    this.mortar = this.add.image(0, 0, 'mortar_tube').setOrigin(0.5, 0.9);
    this.pyro = this.add.sprite(0, 0, 'pyro_sheet', 0).setOrigin(0.5, 0.96);

    this.titleGroup = this.add.container(0, 0);

    this.spectrumBar = this.add.graphics();
    this.titleText = this.add
      .text(0, 0, 'QUANTUM SPARK SYMPHONY', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '48px',
        fontStyle: 'bold',
        color: '#fff6d6',
        stroke: '#12183b',
        strokeThickness: 8,
        shadow: { offsetX: 0, offsetY: 4, color: '#050817', blur: 12, fill: true, stroke: true },
        align: 'center',
      })
      .setOrigin(0.5);

    this.subtitleText = this.add
      .text(0, 0, 'Pack Metal Salts  •  Launch on the Beat  •  Master Atomic Emission Spectra', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#b8d4ff',
        stroke: '#090d24',
        strokeThickness: 4,
        align: 'center',
      })
      .setOrigin(0.5);

    const save = getCachedSave();
    const badgeStr =
      save.highScore > 0
        ? `BEST SHOW: ${save.highScore.toLocaleString()} PTS  •  ${save.bestAccuracy}% ACCURACY`
        : 'FLAME TEST CHEMISTRY  •  3 FESTIVAL ACTS  •  GOLDEN SPARKLER TROPHY';

    this.badgeText = this.add
      .text(0, 0, badgeStr, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffd966',
        backgroundColor: '#0e1636cc',
        padding: { x: 14, y: 6 },
        align: 'center',
      })
      .setOrigin(0.5);

    // Primary Start Show button
    this.startBtn = this.add.container(0, 0);
    this.startBtnBg = this.add.graphics();
    this.drawStartBtn(false);
    this.startBtnLabel = this.add
      .text(0, 0, 'START SHOW', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#130e04',
      })
      .setOrigin(0.5);
    this.startBtn.add([this.startBtnBg, this.startBtnLabel]);
    this.startBtn.setSize(240, 58);
    this.startBtn.setInteractive({ useHandCursor: true });

    this.startBtn.on('pointerover', () => {
      this.drawStartBtn(true);
      this.startBtn.setScale(1.04);
    });
    this.startBtn.on('pointerout', () => {
      this.drawStartBtn(false);
      this.startBtn.setScale(1.0);
    });
    this.startBtn.on('pointerdown', () => {
      this.startGame();
    });

    const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches;
    const hintStr = isTouch
      ? 'Tap Salt Jars to Pack  •  Tap LAUNCH on the Beat  •  Deploy Shield vs Wind'
      : 'Keys 1-7 Pack Salts  •  SPACE Launches  •  Q Shield  •  E Spectra Overload';

    this.hintText = this.add
      .text(0, 0, hintStr, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        color: '#c4dcff',
        backgroundColor: '#090f28cc',
        padding: { x: 14, y: 5 },
        align: 'center',
      })
      .setOrigin(0.5);

    this.titleGroup.add([
      this.spectrumBar,
      this.titleText,
      this.subtitleText,
      this.badgeText,
      this.startBtn,
      this.hintText,
    ]);

    this.input.keyboard?.on('keydown-SPACE', () => this.startGame());
    this.input.keyboard?.on('keydown-ENTER', () => this.startGame());

    this.layoutScene();
    this.resizeHandler = () => this.layoutScene();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.ambientSparks = [];
    });

    syncWindowGameState({
      screen: 'title',
      score: 0,
      lives: 5,
      combo: 0,
      multiplier: 1,
      act: 1,
      packedSalt: 'Li',
      shieldActive: false,
      shieldCooldown: 0,
      overloadActive: false,
      overloadCharge: 0,
      windActive: false,
      cuesResolved: 0,
      cuesTotal: 36,
      accuracy: 100,
      player: { x: this.pyro.x, y: this.pyro.y, pose: 'idle' },
    });
  }

  private drawStartBtn(hovered: boolean): void {
    const w = 240;
    const h = 58;
    this.startBtnBg.clear();
    this.startBtnBg.fillStyle(hovered ? 0xffe485 : 0xffc83d, 1);
    this.startBtnBg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    this.startBtnBg.lineStyle(3, 0xfff8dc, 0.95);
    this.startBtnBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
  }

  private layoutScene(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 460 || w < 720;

    // Cover full viewport preserving aspect ratio on TileSprite
    const texScale = Math.max(h / 1024, 0.5);
    this.bgTile.setSize(w, h);
    this.bgTile.setTileScale(texScale, texScale);

    // Position barge, pyro, and mortar along lower water horizon
    const bargeScale = Phaser.Math.Clamp(w / 1050, 0.55, 1.15) * (compact ? 0.82 : 1.0);
    const bargeY = h * (compact ? 0.91 : 0.89);
    const bargeX = w * 0.24;

    this.barge.setPosition(bargeX, bargeY).setScale(bargeScale);
    this.pyro.setPosition(bargeX - 42 * bargeScale, bargeY - 58 * bargeScale).setScale(0.35 * bargeScale);
    this.mortar.setPosition(bargeX + 92 * bargeScale, bargeY - 54 * bargeScale).setScale(0.38 * bargeScale);

    // Position title stack cleanly in upper-center sky
    this.titleGroup.setPosition(w * 0.5, 0);

    const titleSize = compact ? Math.max(26, Math.round(w * 0.045)) : Math.min(52, Math.round(w * 0.044));
    this.titleText.setFontSize(`${titleSize}px`);
    this.titleText.setPosition(0, h * (compact ? 0.2 : 0.22));

    // Rainbow spectral accent line under title
    const barW = Math.min(w * 0.6, 480);
    const barY = this.titleText.y + titleSize * 0.65;
    this.spectrumBar.clear();
    const segW = barW / METAL_SALTS.length;
    METAL_SALTS.forEach((salt, i) => {
      this.spectrumBar.fillStyle(salt.colorNum, 0.92);
      this.spectrumBar.fillRoundedRect(-barW / 2 + i * segW + 2, barY, segW - 4, 5, 2);
    });

    this.subtitleText.setFontSize(compact ? '13px' : '18px');
    this.subtitleText.setWordWrapWidth(w * 0.86);
    this.subtitleText.setPosition(0, barY + (compact ? 22 : 28));

    this.badgeText.setFontSize(compact ? '11px' : '13px');
    this.badgeText.setPosition(0, this.subtitleText.y + (compact ? 28 : 38));

    this.startBtn.setPosition(0, h * (compact ? 0.66 : 0.6));
    this.startBtn.setScale(compact ? 0.88 : 1.0);

    this.hintText.setFontSize(compact ? '12px' : '14px');
    this.hintText.setWordWrapWidth(w * 0.88);
    this.hintText.setPosition(0, this.startBtn.y + (compact ? 48 : 58));
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.elapsed += dt;

    // Gentle side-scrolling midnight sky & bobbing barge
    this.bgTile.tilePositionX += 14 * dt;
    const bob = Math.sin(this.elapsed * 1.9) * 3.5;
    this.barge.y += (bob - Math.sin((this.elapsed - dt) * 1.9) * 3.5);
    this.pyro.y += (bob - Math.sin((this.elapsed - dt) * 1.9) * 3.5);
    this.mortar.y += (bob - Math.sin((this.elapsed - dt) * 1.9) * 3.5);

    // Occasional ambient fireworks in background sky
    this.nextAmbientBurst -= dt;
    if (this.nextAmbientBurst <= 0) {
      this.nextAmbientBurst = Phaser.Math.FloatBetween(1.4, 2.5);
      this.spawnAmbientFirework();
    }

    for (let i = this.ambientSparks.length - 1; i >= 0; i--) {
      const s = this.ambientSparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        s.sprite.destroy();
        this.ambientSparks.splice(i, 1);
        continue;
      }
      s.vy += 88 * dt;
      s.vx *= 0.985;
      s.vy *= 0.985;
      s.sprite.x += s.vx * dt;
      s.sprite.y += s.vy * dt;
      const t = s.life / s.maxLife;
      s.sprite.setAlpha((1 - t) * 0.85);
      s.sprite.setScale((1 - t * 0.5) * 0.34);
    }
  }

  private spawnAmbientFirework(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const cx = Phaser.Math.FloatBetween(w * 0.14, w * 0.86);
    const cy = Phaser.Math.FloatBetween(h * 0.12, h * 0.45);
    const salt = METAL_SALTS[Math.floor(Math.random() * METAL_SALTS.length)];
    const count = 20;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.1, 0.1);
      const speed = Phaser.Math.FloatBetween(55, 135);
      const sp = this.add
        .image(cx, cy, 'spark_glow')
        .setTint(salt.colorNum)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setScale(0.32)
        .setDepth(1);
      this.ambientSparks.push({
        sprite: sp,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.9, 1.45),
      });
    }
    this.titleGroup.setDepth(10);
    this.barge.setDepth(4);
    this.mortar.setDepth(5);
    this.pyro.setDepth(6);
  }

  private startGame(): void {
    if (this._starting) return;
    this._starting = true;
    audio.unlockAndStartBgm(this);
    audio.playSfx(this, 'sfx_combo', 0.6);
    this.scene.start('GameScene');
  }
}
