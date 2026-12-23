import Phaser from 'phaser';
import { labAudio } from '../audio';
import { FlaskRenderer } from '../flaskRenderer';
import { getCachedSave } from '../platform';
import { createLabButton, LabButton } from '../uiHelpers';
import { REAGENT_LIST } from '../types';

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private veil!: Phaser.GameObjects.Rectangle;
  private flask!: FlaskRenderer;
  private bottles: Phaser.GameObjects.Image[] = [];
  private spectro!: Phaser.GameObjects.Image;

  private titlePanel!: Phaser.GameObjects.Graphics;
  private titleText!: Phaser.GameObjects.Text;
  private subtitleText!: Phaser.GameObjects.Text;
  private formulaBadge!: Phaser.GameObjects.Text;
  private bestScoreText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;

  private startBtn!: LabButton;
  private endlessBtn!: LabButton;
  private muteBtn!: LabButton;

  private starting = false;
  private demoTimer = 0;
  private demoReagentIdx = 0;
  private onResizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super('TitleScene');
  }

  public init(): void {
    this.starting = false;
    this.demoTimer = 0;
    this.demoReagentIdx = 0;
  }

  public create(): void {
    labAudio.bind(this);

    this.bg = this.add.image(0, 0, 'lab_bench').setDepth(0);
    this.veil = this.add.rectangle(0, 0, 100, 100, 0xeef9fb, 0.25).setDepth(5);

    // Decorative live lab equipment on the bench
    this.bottles = [
      this.add.image(0, 0, 'bottle_cobalt').setOrigin(0.5, 1).setDepth(12),
      this.add.image(0, 0, 'bottle_emerald').setOrigin(0.5, 1).setDepth(12),
      this.add.image(0, 0, 'bottle_magenta').setOrigin(0.5, 1).setDepth(12),
    ];
    this.spectro = this.add.image(0, 0, 'spectrophotometer').setOrigin(0.5, 1).setDepth(12);

    this.flask = new FlaskRenderer(this);
    this.flask.setLoupeEnabled(false);
    this.flask.setState({
      currentVolumeMl: 78,
      targetVolumeMl: 100,
      stockMl: 25,
      stockMolarity: 2.0,
      reagent: 'cobalt',
      fizzIntensity: 0.18,
    });

    // Clean clinical header card
    this.titlePanel = this.add.graphics().setDepth(35);

    this.titleText = this.add
      .text(0, 0, 'MOLARITY MIXER LAB', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#0b3b49',
      })
      .setOrigin(0.5)
      .setDepth(36);

    this.subtitleText = this.add
      .text(0, 0, 'Precision Clinical Dilution & Spectrophotometry', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '17px',
        color: '#1e5b6b',
      })
      .setOrigin(0.5)
      .setDepth(36);

    this.formulaBadge = this.add
      .text(0, 0, 'M₁V₁ = M₂V₂   •   V₁ = (M₂ × V₂) / M₁', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#0f766e',
        backgroundColor: '#dff7f4',
        padding: { x: 12, y: 5 },
      })
      .setOrigin(0.5)
      .setDepth(36);

    const save = getCachedSave();
    this.bestScoreText = this.add
      .text(
        0,
        0,
        save.bestShiftScore > 0
          ? `BEST SHIFT: ${save.bestShiftScore} PTS  •  BATCHES PREPARED: ${save.totalBatchesPrepared}`
          : 'PREPARE 6 PRECISION IV DRIPS & DYE BATHS WITHOUT WASTING REAGENTS',
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          color: '#335c67',
        }
      )
      .setOrigin(0.5)
      .setDepth(36);

    const isTouch =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches;

    this.hintText = this.add
      .text(
        0,
        0,
        isTouch
          ? 'Tap bottles to select stock • Set mL & Dispense • Hold H₂O to fill to the meniscus'
          : 'Click bottles to select stock • Set V₁ mL & Dispense • Hold H₂O (or Space) to fill to the meniscus',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '14px',
          color: '#25525f',
          align: 'center',
        }
      )
      .setOrigin(0.5)
      .setDepth(36);

    this.startBtn = createLabButton(this, 0, 0, {
      width: 230,
      height: 54,
      label: 'START SHIFT',
      sublabel: '6 CLINICAL ORDERS',
      bgColor: 0x0f766e,
      hoverColor: 0x14b8a6,
      borderColor: 0x0a534d,
      fontSize: 20,
      onClick: () => this.launchLab('shift'),
    });
    this.startBtn.container.setDepth(40);

    this.endlessBtn = createLabButton(this, 0, 0, {
      width: 196,
      height: 54,
      label: 'ENDLESS LAB',
      sublabel: 'INFINITE ORDERS',
      bgColor: 0x1e6bff,
      hoverColor: 0x3b82f6,
      borderColor: 0x154bb8,
      fontSize: 18,
      onClick: () => this.launchLab('endless'),
    });
    this.endlessBtn.container.setDepth(40);

    this.muteBtn = createLabButton(this, 0, 0, {
      width: 96,
      height: 38,
      label: labAudio.isMuted() ? 'SOUND: OFF' : 'SOUND: ON',
      bgColor: 0xf0fdfa,
      hoverColor: 0xccfbf1,
      borderColor: 0x0f766e,
      textColor: '#0f4c5c',
      fontSize: 13,
      onClick: () => {
        const muted = labAudio.toggleMute();
        this.muteBtn.setLabel(muted ? 'SOUND: OFF' : 'SOUND: ON');
        if (!muted) labAudio.play('ui_click', 0.5);
      },
    });
    this.muteBtn.container.setDepth(40);

    // Keyboard quick-start
    this.input.keyboard?.on('keydown-ENTER', () => this.launchLab('shift'));
    this.input.keyboard?.on('keydown-SPACE', () => this.launchLab('shift'));

    // Update global window.game state
    if (window.game) {
      window.game.state.screen = 'title';
      window.game.startShift = (mode = 'shift') => this.launchLab(mode);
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
      this.flask.destroy();
    });
  }

  private launchLab(mode: 'shift' | 'endless'): void {
    if (this.starting) return;
    this.starting = true;
    labAudio.unlockAndStartBgm();
    labAudio.play('ui_click', 0.6);
    this.scene.start('LabScene', { mode });
  }

  private layoutScene(w: number, h: number): void {
    const compact = h < 460 || w < 760;

    // Cover background cleanly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
    this.veil.setPosition(w / 2, h / 2).setSize(w, h);

    // Bench props grounded near bottom
    const benchY = h * 0.9;
    const propScale = Phaser.Math.Clamp(Math.min(w / 1280, h / 720), 0.45, 1.0);

    this.bottles[0].setPosition(w * 0.14, benchY).setScale(propScale * 0.62);
    this.bottles[1].setPosition(w * 0.24, benchY).setScale(propScale * 0.62);
    this.bottles[2].setPosition(w * 0.34, benchY).setScale(propScale * 0.62);

    this.flask.setLayout(w * 0.52, benchY + 6 * propScale, propScale * 0.72);
    this.spectro.setPosition(w * 0.8, benchY + 12 * propScale).setScale(propScale * 0.68);

    // Clinical header card positioned in upper-middle clean-room window
    const cardW = Math.min(w - 36, compact ? 580 : 680);
    const cardH = compact ? 236 : 292;
    const cardX = w / 2;
    const cardY = Math.max(cardH / 2 + 16, h * (compact ? 0.46 : 0.42));

    this.titlePanel.clear();
    this.titlePanel.fillStyle(0xffffff, 0.92);
    this.titlePanel.fillRoundedRect(cardX - cardW / 2, cardY - cardH / 2, cardW, cardH, 18);
    this.titlePanel.lineStyle(3, 0x0f766e, 0.85);
    this.titlePanel.strokeRoundedRect(cardX - cardW / 2, cardY - cardH / 2, cardW, cardH, 18);

    // Top clinical teal accent bar
    this.titlePanel.fillStyle(0x0f766e, 1);
    this.titlePanel.fillRoundedRect(cardX - cardW / 2, cardY - cardH / 2, cardW, 10, {
      tl: 18,
      tr: 18,
      bl: 0,
      br: 0,
    });

    this.titleText
      .setFontSize(compact ? '28px' : '42px')
      .setPosition(cardX, cardY - cardH / 2 + (compact ? 38 : 50));

    this.subtitleText
      .setFontSize(compact ? '14px' : '17px')
      .setPosition(cardX, cardY - cardH / 2 + (compact ? 66 : 86));

    this.formulaBadge
      .setFontSize(compact ? '12px' : '14px')
      .setPosition(cardX, cardY - cardH / 2 + (compact ? 98 : 124));

    const btnY = cardY - cardH / 2 + (compact ? 152 : 186);
    const gap = compact ? 14 : 20;
    const btnW1 = compact ? 190 : 230;
    const btnW2 = compact ? 168 : 196;
    const btnH = compact ? 48 : 54;
    this.startBtn.resize(btnW1, btnH);
    this.endlessBtn.resize(btnW2, btnH);
    this.startBtn.container.setPosition(cardX - (btnW2 / 2 + gap / 2), btnY);
    this.endlessBtn.container.setPosition(cardX + (btnW1 / 2 + gap / 2), btnY);

    this.bestScoreText
      .setFontSize(compact ? '11px' : '12px')
      .setPosition(cardX, cardY + cardH / 2 - (compact ? 42 : 52));

    this.hintText
      .setFontSize(compact ? '12px' : '13px')
      .setWordWrapWidth(cardW - 32)
      .setPosition(cardX, cardY + cardH / 2 - (compact ? 19 : 24));

    this.muteBtn.container.setPosition(w - 64, 30);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.demoTimer += dt;
    if (this.demoTimer >= 3.2) {
      this.demoTimer = 0;
      this.demoReagentIdx = (this.demoReagentIdx + 1) % REAGENT_LIST.length;
      const reagent = REAGENT_LIST[this.demoReagentIdx];
      this.flask.setState({
        currentVolumeMl: 65 + this.demoReagentIdx * 12,
        targetVolumeMl: 100,
        stockMl: 25,
        stockMolarity: 2.0,
        reagent,
        fizzIntensity: 0.22,
      });
      this.flask.disturbSurface(2.4);
    }
    this.flask.update(dt);
  }
}
