import Phaser from 'phaser';
import { audio } from '../audio';
import { METAL_SALTS } from '../chemistry';
import { hidePlatformGamepad } from '../platform';
import { syncWindowGameState } from '../stateBridge';
import { ShowSummaryData } from '../types';

export class SummaryScene extends Phaser.Scene {
  private bgTile!: Phaser.GameObjects.TileSprite;
  private cardGroup!: Phaser.GameObjects.Container;
  private cardBg!: Phaser.GameObjects.Graphics;
  private trophyImg!: Phaser.GameObjects.Image;
  private trophyGlow!: Phaser.GameObjects.Image;
  private headingText!: Phaser.GameObjects.Text;
  private tierText!: Phaser.GameObjects.Text;
  private statsText!: Phaser.GameObjects.Text;
  private encoreBtn!: Phaser.GameObjects.Container;
  private titleBtn!: Phaser.GameObjects.Container;

  private summary!: ShowSummaryData;
  private elapsed = 0;
  private _transitioning = false;
  private resizeHandler?: () => void;

  constructor() {
    super('SummaryScene');
  }

  public init(data?: Partial<ShowSummaryData>): void {
    this._transitioning = false;
    this.elapsed = 0;
    const raw = data && typeof data === 'object' ? data : {};
    this.summary = {
      score: Number.isFinite(raw.score) ? Number(raw.score) : 0,
      highScore: Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0,
      accuracy: Number.isFinite(raw.accuracy) ? Number(raw.accuracy) : 0,
      maxCombo: Number.isFinite(raw.maxCombo) ? Number(raw.maxCombo) : 0,
      perfectCount: Number.isFinite(raw.perfectCount) ? Number(raw.perfectCount) : 0,
      greatCount: Number.isFinite(raw.greatCount) ? Number(raw.greatCount) : 0,
      goodCount: Number.isFinite(raw.goodCount) ? Number(raw.goodCount) : 0,
      missCount: Number.isFinite(raw.missCount) ? Number(raw.missCount) : 0,
      totalCues: Number.isFinite(raw.totalCues) ? Number(raw.totalCues) : 36,
      actsCompleted: Number.isFinite(raw.actsCompleted) ? Number(raw.actsCompleted) : 0,
      completedShow: Boolean(raw.completedShow),
      trophy: raw.trophy ?? 'PARTICIPANT',
    };
  }

  public create(): void {
    hidePlatformGamepad();
    audio.setOverloadRate(false);
    audio.playSfx(this, 'sfx_trophy', 0.72);

    this.bgTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, 'midnight_harbor');
    this.bgTile.setOrigin(0, 0);

    this.cardGroup = this.add.container(0, 0);
    this.cardBg = this.add.graphics();

    this.trophyGlow = this.add
      .image(0, 0, 'spark_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xffd25a)
      .setAlpha(0.75);

    this.trophyImg = this.add.image(0, 0, 'golden_trophy').setOrigin(0.5);

    // Tint trophy based on earned tier
    if (this.summary.trophy === 'SILVER') {
      this.trophyImg.setTint(0xdce8ff);
      this.trophyGlow.setTint(0x9bc8ff);
    } else if (this.summary.trophy === 'BRONZE') {
      this.trophyImg.setTint(0xe0965e);
      this.trophyGlow.setTint(0xff944d);
    } else if (this.summary.trophy === 'PARTICIPANT') {
      this.trophyImg.setTint(0x8899bb);
      this.trophyGlow.setTint(0x6677aa).setAlpha(0.35);
    }

    const heading = this.summary.completedShow ? 'FESTIVAL FINALE COMPLETE!' : 'SHOW CONCLUDED';
    this.headingText = this.add
      .text(0, 0, heading, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '34px',
        fontStyle: 'bold',
        color: '#fff4cf',
        stroke: '#101638',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const tierLabels: Record<ShowSummaryData['trophy'], string> = {
      GOLD: 'GOLDEN SPARKLER FESTIVAL TROPHY',
      SILVER: 'SILVER STARBURST AWARD',
      BRONZE: 'BRONZE FLAME TEST MEDAL',
      PARTICIPANT: 'APPRENTICE PYROTECHNICIAN',
    };
    const tierColors: Record<ShowSummaryData['trophy'], string> = {
      GOLD: '#ffd94d',
      SILVER: '#d4e6ff',
      BRONZE: '#ffa66b',
      PARTICIPANT: '#9db5e0',
    };

    this.tierText = this.add
      .text(0, 0, tierLabels[this.summary.trophy], {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: tierColors[this.summary.trophy],
      })
      .setOrigin(0.5);

    const statsLines = [
      `FINAL SCORE:  ${this.summary.score.toLocaleString()}   |   BEST: ${this.summary.highScore.toLocaleString()}`,
      `ACCURACY:     ${this.summary.accuracy}%   |   MAX COMBO: x${Math.min(5, 1 + Math.floor(this.summary.maxCombo / 3))} (${this.summary.maxCombo} streak)`,
      `PERFECT: ${this.summary.perfectCount}   GREAT: ${this.summary.greatCount}   GOOD: ${this.summary.goodCount}   MISSED: ${this.summary.missCount}`,
    ].join('\n');

    this.statsText = this.add
      .text(0, 0, statsLines, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '14px',
        color: '#dbe8ff',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5);

    this.encoreBtn = this.makeButton('ENCORE SHOW', 0xffc83d, '#120d04', () => this.restartShow());
    this.titleBtn = this.makeButton('TITLE', 0x253263, '#e8f0ff', () => this.goTitle());

    this.cardGroup.add([
      this.cardBg,
      this.trophyGlow,
      this.trophyImg,
      this.headingText,
      this.tierText,
      this.statsText,
      this.encoreBtn,
      this.titleBtn,
    ]);

    this.input.keyboard?.on('keydown-SPACE', () => this.restartShow());
    this.input.keyboard?.on('keydown-ENTER', () => this.restartShow());

    this.layoutScene();
    this.resizeHandler = () => this.layoutScene();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    syncWindowGameState({
      screen: 'gameover',
      score: this.summary.score,
      lives: this.summary.completedShow ? 5 : 0,
      combo: this.summary.maxCombo,
      multiplier: 1,
      act: Math.max(1, this.summary.actsCompleted),
      packedSalt: 'Li',
      shieldActive: false,
      shieldCooldown: 0,
      overloadActive: false,
      overloadCharge: 0,
      windActive: false,
      cuesResolved: this.summary.totalCues,
      cuesTotal: this.summary.totalCues,
      accuracy: this.summary.accuracy,
      player: { x: 0, y: 0, pose: 'celebrate' },
    });
  }

  private makeButton(
    label: string,
    fillColor: number,
    textColor: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const w = 186;
    const h = 48;
    const cont = this.add.container(0, 0);
    const bg = this.add.graphics();
    const draw = (bright: boolean) => {
      bg.clear();
      bg.fillStyle(fillColor, bright ? 1 : 0.92);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 11);
      bg.lineStyle(2, 0xfff5d6, bright ? 1 : 0.6);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 11);
    };
    draw(false);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: textColor,
      })
      .setOrigin(0.5);

    cont.add([bg, txt]);
    cont.setSize(w, h);
    cont.setInteractive({ useHandCursor: true });
    cont.on('pointerover', () => {
      draw(true);
      cont.setScale(1.04);
    });
    cont.on('pointerout', () => {
      draw(false);
      cont.setScale(1.0);
    });
    cont.on('pointerdown', onClick);
    return cont;
  }

  private layoutScene(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 720;

    const texScale = Math.max(h / 1024, 0.5);
    this.bgTile.setSize(w, h);
    this.bgTile.setTileScale(texScale, texScale);

    const cardW = Math.min(w - 32, compact ? 580 : 660);
    const cardH = Math.min(h - 24, compact ? 340 : 490);
    this.cardGroup.setPosition(w * 0.5, h * 0.5);

    this.cardBg.clear();
    this.cardBg.fillStyle(0x0b122e, 0.92);
    this.cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 18);
    this.cardBg.lineStyle(2.5, 0xffd25a, 0.78);
    this.cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 18);

    // Spectrum accent bar at top of card
    const barW = cardW - 44;
    const segW = barW / METAL_SALTS.length;
    METAL_SALTS.forEach((s, i) => {
      this.cardBg.fillStyle(s.colorNum, 0.9);
      this.cardBg.fillRect(-barW / 2 + i * segW, -cardH / 2 + 10, segW - 2, 4);
    });

    const trophyScale = compact ? 0.36 : 0.58;
    const trophyY = -cardH * 0.25;
    this.trophyImg.setPosition(0, trophyY).setScale(trophyScale);
    this.trophyGlow.setPosition(0, trophyY).setScale(compact ? 1.8 : 2.8);

    this.headingText.setFontSize(compact ? '22px' : '32px');
    this.headingText.setPosition(0, trophyY + (compact ? 60 : 92));

    this.tierText.setFontSize(compact ? '15px' : '19px');
    this.tierText.setPosition(0, this.headingText.y + (compact ? 26 : 34));

    this.statsText.setFontSize(compact ? '11px' : '13px');
    this.statsText.setPosition(0, this.tierText.y + (compact ? 48 : 66));

    const btnY = cardH * 0.5 - (compact ? 36 : 44);
    const btnScale = compact ? 0.85 : 1.0;
    this.encoreBtn.setPosition(-102 * btnScale, btnY).setScale(btnScale);
    this.titleBtn.setPosition(102 * btnScale, btnY).setScale(btnScale);
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.elapsed += dt;
    this.bgTile.tilePositionX += 10 * dt;
    this.trophyGlow.setAlpha(0.55 + Math.sin(this.elapsed * 3.2) * 0.22);
    this.trophyImg.setAngle(Math.sin(this.elapsed * 2.1) * 3.2);
  }

  private restartShow(): void {
    if (this._transitioning) return;
    this._transitioning = true;
    audio.unlockAndStartBgm(this);
    audio.playSfx(this, 'sfx_combo', 0.55);
    this.scene.start('GameScene');
  }

  private goTitle(): void {
    if (this._transitioning) return;
    this._transitioning = true;
    this.scene.start('TitleScene');
  }
}
