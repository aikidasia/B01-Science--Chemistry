import Phaser from 'phaser';
import { ShiftSummaryData } from '../types';
import { createLabButton, LabButton } from '../uiHelpers';
import { labAudio } from '../audio';

export class ShiftSummaryScene extends Phaser.Scene {
  private summary!: ShiftSummaryData;
  private bg!: Phaser.GameObjects.Image;
  private veil!: Phaser.GameObjects.Rectangle;
  private cardGfx!: Phaser.GameObjects.Graphics;
  private heading!: Phaser.GameObjects.Text;
  private gradeBadge!: Phaser.GameObjects.Text;
  private statsText!: Phaser.GameObjects.Text;
  private bestText!: Phaser.GameObjects.Text;

  private retryBtn!: LabButton;
  private endlessBtn!: LabButton;
  private titleBtn!: LabButton;
  private transitioning = false;
  private onResizeHandler?: (size: Phaser.Structs.Size) => void;

  constructor() {
    super('ShiftSummaryScene');
  }

  public init(data?: Partial<ShiftSummaryData>): void {
    this.transitioning = false;
    this.summary = {
      mode: data?.mode ?? 'shift',
      score: Number.isFinite(data?.score) ? data!.score! : 0,
      ordersCompleted: Number.isFinite(data?.ordersCompleted) ? data!.ordersCompleted! : 0,
      ordersTotal: Number.isFinite(data?.ordersTotal) ? data!.ordersTotal! : 6,
      exactMatches: Number.isFinite(data?.exactMatches) ? data!.exactMatches! : 0,
      avgAccuracyPct: Number.isFinite(data?.avgAccuracyPct) ? data!.avgAccuracyPct! : 0,
      efficiencyPct: Number.isFinite(data?.efficiencyPct) ? data!.efficiencyPct! : 100,
      reagentWastedMl: Number.isFinite(data?.reagentWastedMl) ? data!.reagentWastedMl! : 0,
      bestScore: Number.isFinite(data?.bestScore) ? data!.bestScore! : 0,
      grade: data?.grade ?? 'C',
    };
  }

  public create(): void {
    labAudio.bind(this);
    labAudio.stopWaterPour();

    this.bg = this.add.image(0, 0, 'lab_bench').setDepth(0);
    this.veil = this.add.rectangle(0, 0, 100, 100, 0x0b3b49, 0.42).setDepth(5);
    this.cardGfx = this.add.graphics().setDepth(10);

    const titleLabel =
      this.summary.mode === 'shift' ? 'CLINICAL SHIFT COMPLETE' : 'ENDLESS SHIFT REPORT';
    this.heading = this.add
      .text(0, 0, titleLabel, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#0b3b49',
      })
      .setOrigin(0.5)
      .setDepth(15);

    const gradeColor =
      this.summary.grade === 'S'
        ? '#047857'
        : this.summary.grade === 'A'
          ? '#0f766e'
          : this.summary.grade === 'B'
            ? '#1d4ed8'
            : '#b45309';

    this.gradeBadge = this.add
      .text(0, 0, `GRADE ${this.summary.grade}`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '28px',
        fontStyle: 'bold',
        color: gradeColor,
        backgroundColor: '#e6faf6',
        padding: { x: 18, y: 6 },
      })
      .setOrigin(0.5)
      .setDepth(15);

    const lines = [
      `FINAL SCORE:        ${this.summary.score} PTS`,
      `EXACT MATCHES:      ${this.summary.exactMatches} / ${this.summary.ordersCompleted}`,
      `AVG ACCURACY:       ${this.summary.avgAccuracyPct.toFixed(1)}%`,
      `REAGENT EFFICIENCY: ${Math.round(this.summary.efficiencyPct)}%  (Wasted: ${this.summary.reagentWastedMl.toFixed(1)} mL)`,
    ];
    this.statsText = this.add
      .text(0, 0, lines.join('\n'), {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#1e3a4c',
        lineSpacing: 8,
      })
      .setOrigin(0.5)
      .setDepth(15);

    this.bestText = this.add
      .text(0, 0, `PERSONAL BEST: ${this.summary.bestScore} PTS`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#0f766e',
      })
      .setOrigin(0.5)
      .setDepth(15);

    this.retryBtn = createLabButton(this, 0, 0, {
      width: 170,
      height: 48,
      label: 'NEW SHIFT',
      bgColor: 0x0f766e,
      hoverColor: 0x14b8a6,
      borderColor: 0x0a534d,
      fontSize: 16,
      onClick: () => this.go('LabScene', { mode: 'shift' }),
    });
    this.retryBtn.container.setDepth(20);

    this.endlessBtn = createLabButton(this, 0, 0, {
      width: 170,
      height: 48,
      label: 'ENDLESS LAB',
      bgColor: 0x1e6bff,
      hoverColor: 0x3b82f6,
      borderColor: 0x154bb8,
      fontSize: 16,
      onClick: () => this.go('LabScene', { mode: 'endless' }),
    });
    this.endlessBtn.container.setDepth(20);

    this.titleBtn = createLabButton(this, 0, 0, {
      width: 130,
      height: 48,
      label: 'TITLE',
      bgColor: 0xf1f5f9,
      hoverColor: 0xe2e8f0,
      borderColor: 0x64748b,
      textColor: '#1e293b',
      fontSize: 16,
      onClick: () => this.go('TitleScene'),
    });
    this.titleBtn.container.setDepth(20);

    if (window.game) {
      window.game.state.screen = 'gameover';
      window.game.state.score = this.summary.score;
    }

    this.layoutScene(this.scale.width, this.scale.height);
    this.onResizeHandler = (size: Phaser.Structs.Size) => {
      this.layoutScene(size.width, size.height);
    };
    this.scale.on('resize', this.onResizeHandler);

    this.events.once('shutdown', () => {
      if (this.onResizeHandler) {
        this.scale.off('resize', this.onResizeHandler);
      }
    });
  }

  private go(sceneKey: string, data?: object): void {
    if (this.transitioning) return;
    this.transitioning = true;
    labAudio.play('ui_click', 0.6);
    this.scene.start(sceneKey, data);
  }

  private layoutScene(w: number, h: number): void {
    const compact = h < 460 || w < 760;
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
    this.veil.setPosition(w / 2, h / 2).setSize(w, h);

    const cardW = Math.min(w - 32, compact ? 560 : 620);
    const cardH = Math.min(h - 28, compact ? 330 : 390);
    const cx = w / 2;
    const cy = h / 2;

    this.cardGfx.clear();
    this.cardGfx.fillStyle(0xffffff, 0.96);
    this.cardGfx.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    this.cardGfx.lineStyle(3, 0x0f766e, 0.9);
    this.cardGfx.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);

    this.heading
      .setFontSize(compact ? '24px' : '30px')
      .setPosition(cx, cy - cardH / 2 + (compact ? 34 : 44));

    this.gradeBadge
      .setFontSize(compact ? '22px' : '26px')
      .setPosition(cx, cy - cardH / 2 + (compact ? 78 : 96));

    this.statsText
      .setFontSize(compact ? '13px' : '15px')
      .setPosition(cx, cy + (compact ? 8 : 16));

    this.bestText
      .setFontSize(compact ? '13px' : '15px')
      .setPosition(cx, cy + cardH / 2 - (compact ? 86 : 104));

    const btnY = cy + cardH / 2 - (compact ? 38 : 46);
    const btnW = compact ? 148 : 168;
    const btnH = compact ? 42 : 48;
    this.retryBtn.resize(btnW, btnH);
    this.endlessBtn.resize(btnW, btnH);
    this.titleBtn.resize(compact ? 110 : 130, btnH);

    this.retryBtn.container.setPosition(cx - btnW - 14, btnY);
    this.endlessBtn.container.setPosition(cx, btnY);
    this.titleBtn.container.setPosition(cx + (btnW + (compact ? 110 : 130)) / 2 + 14, btnY);
  }
}
