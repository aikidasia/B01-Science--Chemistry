import Phaser from 'phaser';
import { audioManager } from '../audio';
import { TARGET_ATOMS } from '../chemistry';
import { getCachedSave } from '../platform';

interface GameOverData {
  victory?: boolean;
  score?: number;
  stagesCleared?: number;
  lastAtom?: string;
}

export class GameOverScene extends Phaser.Scene {
  private victory = false;
  private finalScore = 0;
  private stagesCleared = 0;
  private lastAtom = 'Hydrogen-1';

  private bg!: Phaser.GameObjects.Image;
  private panelGfx!: Phaser.GameObjects.Graphics;
  private techSprite!: Phaser.GameObjects.Image;
  private headingText!: Phaser.GameObjects.Text;
  private subText!: Phaser.GameObjects.Text;
  private statsText!: Phaser.GameObjects.Text;
  private bestText!: Phaser.GameObjects.Text;
  private btnBg!: Phaser.GameObjects.Graphics;
  private btnLabel!: Phaser.GameObjects.Text;
  private btnHit!: Phaser.GameObjects.Zone;

  private restarting = false;
  private btnHovered = false;

  constructor() {
    super('GameOverScene');
  }

  public init(data?: GameOverData): void {
    this.victory = Boolean(data?.victory);
    this.finalScore = data?.score ?? 0;
    this.stagesCleared = data?.stagesCleared ?? 0;
    this.lastAtom = data?.lastAtom ?? 'Hydrogen-1';
  }

  public create(): void {
    this.restarting = false;
    this.btnHovered = false;

    this.bg = this.add.image(0, 0, 'lab_chamber').setOrigin(0.5);
    this.panelGfx = this.add.graphics();
    this.techSprite = this.add.image(0, 0, 'technician_holo').setOrigin(0.5);

    this.headingText = this.add
      .text(0, 0, this.victory ? 'QUANTUM MASTER FORGER!' : 'CONTAINMENT BREACH', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '40px',
        fontStyle: 'bold',
        color: this.victory ? '#fef08a' : '#fda4af',
        stroke: '#040c18',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.subText = this.add
      .text(
        0,
        0,
        this.victory
          ? 'All 12 target elements stabilized cleanly!'
          : `Containment destabilized while assembling ${this.lastAtom}`,
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '18px',
          color: '#cbd5e1',
        }
      )
      .setOrigin(0.5);

    this.statsText = this.add
      .text(0, 0, `FINAL SCORE: ${this.finalScore.toLocaleString()}   •   ATOMS STABILIZED: ${this.stagesCleared}/${TARGET_ATOMS.length}`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#67e8f9',
      })
      .setOrigin(0.5);

    const best = Math.max(getCachedSave().highScore, this.finalScore);
    this.bestText = this.add
      .text(0, 0, `BEST LAB RECORD: ${best.toLocaleString()} PTS`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '14px',
        color: '#fbbf24',
      })
      .setOrigin(0.5);

    this.btnBg = this.add.graphics();
    this.btnLabel = this.add
      .text(0, 0, 'FORGE AGAIN', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#03131d',
      })
      .setOrigin(0.5);

    this.btnHit = this.add.zone(0, 0, 240, 54).setInteractive({ useHandCursor: true });
    this.btnHit.on('pointerover', () => {
      this.btnHovered = true;
      this.drawButton();
    });
    this.btnHit.on('pointerout', () => {
      this.btnHovered = false;
      this.drawButton();
    });
    this.btnHit.on('pointerdown', () => this.restartGame());

    this.input.keyboard?.on('keydown-ENTER', () => this.restartGame());
    this.input.keyboard?.on('keydown-SPACE', () => this.restartGame());

    this.layout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });
  }

  public getVictory(): boolean {
    return this.victory;
  }

  public getFinalScore(): number {
    return this.finalScore;
  }

  public restartGame(): void {
    if (this.restarting) return;
    this.restarting = true;
    audioManager.unlockAndStartBgm();
    audioManager.play('ui_click');
    this.scene.start('GameScene', { stageIndex: 0, score: 0, streak: 0 });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private drawButton(): void {
    const w = 240;
    const h = 54;
    const bx = this.btnHit.x - w / 2;
    const by = this.btnHit.y - h / 2;
    this.btnBg.clear();
    this.btnBg.fillStyle(this.btnHovered ? 0x67f3ff : 0x22d3ee, 1);
    this.btnBg.fillRoundedRect(bx, by, w, h, 10);
    this.btnBg.lineStyle(2, 0xfef08a, this.btnHovered ? 1 : 0.75);
    this.btnBg.strokeRoundedRect(bx, by, w, h, 10);
  }

  private layout(w: number, h: number): void {
    const cx = w / 2;
    const cy = h / 2;
    const compact = h < 480 || w < 800;

    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(cx, cy).setScale(bgScale);

    const cardW = Math.min(w - 32, compact ? 600 : 660);
    const cardH = Math.min(h - 32, compact ? 310 : 380);
    const cardX = cx - cardW / 2;
    const cardY = cy - cardH / 2;

    this.panelGfx.clear();
    this.panelGfx.fillStyle(0x050e1c, 0.88);
    this.panelGfx.fillRoundedRect(cardX, cardY, cardW, cardH, 16);
    this.panelGfx.lineStyle(2, this.victory ? 0xfbbf24 : 0xf43f5e, 0.85);
    this.panelGfx.strokeRoundedRect(cardX, cardY, cardW, cardH, 16);

    const techSize = compact ? 68 : 96;
    this.techSprite.setPosition(cx, cardY + (compact ? 46 : 66)).setScale(techSize / 256);

    this.headingText.setFontSize(compact ? '28px' : '40px').setPosition(cx, cardY + (compact ? 102 : 142));
    this.subText
      .setFontSize(compact ? '14px' : '18px')
      .setWordWrapWidth(cardW - 36)
      .setAlign('center')
      .setPosition(cx, cardY + (compact ? 136 : 184));
    this.statsText
      .setFontSize(compact ? '13px' : '16px')
      .setPosition(cx, cardY + (compact ? 174 : 226));
    this.bestText
      .setFontSize(compact ? '12px' : '14px')
      .setPosition(cx, cardY + (compact ? 202 : 258));

    const btnY = cardY + cardH - (compact ? 48 : 60);
    this.btnHit.setPosition(cx, btnY);
    this.btnLabel.setPosition(cx, btnY);
    this.drawButton();
  }
}
