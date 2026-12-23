import Phaser from 'phaser';
import { audioManager } from '../audio';
import { appState } from '../state';

export class TitleScene extends Phaser.Scene {
  private bgImage!: Phaser.GameObjects.Image;
  private shade!: Phaser.GameObjects.Rectangle;
  private railBeam!: Phaser.GameObjects.Graphics;
  private depotSprite!: Phaser.GameObjects.Image;
  private reactorSprite!: Phaser.GameObjects.Sprite;
  private robotSprite!: Phaser.GameObjects.Sprite;
  private titleGroup!: Phaser.GameObjects.Container;
  private playBtn!: Phaser.GameObjects.Container;
  private playBtnBg!: Phaser.GameObjects.Graphics;
  private playBtnText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private starting = false;
  private robotProgress = 0;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this.starting = false;
    this.robotProgress = 0;
    appState.runtime.screen = 'title';
  }

  public create(): void {
    this.starting = false;
    this.bgImage = this.add.image(0, 0, 'lab_bg').setOrigin(0.5);
    this.shade = this.add.rectangle(0, 0, 100, 100, 0x07101d, 0.42).setOrigin(0.5);

    this.railBeam = this.add.graphics();

    this.depotSprite = this.add.image(0, 0, 'supply_depot').setOrigin(0.5, 1);
    this.reactorSprite = this.add.sprite(0, 0, 'reactor_states', 1).setOrigin(0.5, 1);
    this.robotSprite = this.add.sprite(0, 0, 'robot_railcar_ride', 0).setOrigin(0.5, 1);
    this.robotSprite.play('robot_ride');

    // Title lockup container
    this.titleGroup = this.add.container(0, 0);

    const badgeBg = this.add.graphics();
    badgeBg.fillStyle(0x0f2438, 0.92);
    badgeBg.lineStyle(2, 0x22d3ee, 0.85);
    badgeBg.fillRoundedRect(-175, -108, 350, 32, 16);
    badgeBg.strokeRoundedRect(-175, -108, 350, 32, 16);

    const badgeText = this.add
      .text(0, -92, 'HS CHEMISTRY · DIMENSIONAL ANALYSIS', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#67e8f9',
        letterSpacing: 1.2,
      })
      .setOrigin(0.5);

    const titleShadow = this.add
      .text(3, -31, 'MOLE BRIDGE BUILDER', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '54px',
        fontStyle: 'bold',
        color: '#030712',
      })
      .setOrigin(0.5);

    const titleMain = this.add
      .text(0, -34, 'MOLE BRIDGE BUILDER', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '54px',
        fontStyle: 'bold',
        color: '#f8fafc',
        stroke: '#0e7490',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(0, 20, 'Grams  ⇄  Moles  ⇄  Particles (6.022 × 10²³)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#fde68a',
        stroke: '#0b1320',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.titleGroup.add([badgeBg, badgeText, titleShadow, titleMain, subtitle]);

    // Tactile PLAY CTA button
    this.playBtn = this.add.container(0, 0);
    this.playBtnBg = this.add.graphics();
    this.drawPlayButton(false);

    this.playBtnText = this.add
      .text(0, 0, 'START BUILDING', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#042f2e',
      })
      .setOrigin(0.5);

    this.playBtn.add([this.playBtnBg, this.playBtnText]);
    this.playBtn.setSize(260, 62);
    this.playBtn.setInteractive({ useHandCursor: true });

    this.playBtn.on('pointerover', () => {
      this.drawPlayButton(true);
      this.tweens.add({ targets: this.playBtn, scale: 1.04, duration: 90 });
    });
    this.playBtn.on('pointerout', () => {
      this.drawPlayButton(false);
      this.tweens.add({ targets: this.playBtn, scale: 1.0, duration: 90 });
    });
    this.playBtn.on('pointerdown', () => this.startGame());

    const isCoarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
    this.hintText = this.add
      .text(
        0,
        0,
        isCoarse
          ? 'Tap START or anywhere to begin'
          : 'Click START or press SPACE / ENTER to begin',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '15px',
          color: '#cbd5e1',
          stroke: '#0b1320',
          strokeThickness: 3,
        }
      )
      .setOrigin(0.5);

    // Allow tapping anywhere on canvas to start (after short debounce)
    this.input.on('pointerdown', () => {
      this.startGame();
    });

    this.input.keyboard?.on('keydown-SPACE', () => this.startGame());
    this.input.keyboard?.on('keydown-ENTER', () => this.startGame());

    this.layoutScene(this.scale.width, this.scale.height);
    const onResize = (size: Phaser.Structs.Size) => {
      this.layoutScene(size.width, size.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });
  }

  private drawPlayButton(hover: boolean): void {
    this.playBtnBg.clear();
    this.playBtnBg.fillStyle(hover ? 0x34d399 : 0x10b981, 1);
    this.playBtnBg.lineStyle(3, hover ? 0xd1fae5 : 0x6ee7b7, 1);
    this.playBtnBg.fillRoundedRect(-130, -31, 260, 62, 14);
    this.playBtnBg.strokeRoundedRect(-130, -31, 260, 62, 14);
  }

  public startGame(levelId?: number): void {
    if (this.starting) return;
    this.starting = true;
    audioManager.unlockAndStartBgm();
    audioManager.playSfx('sfx_click', 0.6);
    const targetLevel = levelId ?? appState.save.currentLevelId ?? 1;
    this.scene.start('GameScene', { levelId: targetLevel });
  }

  private layoutScene(w: number, h: number): void {
    const cx = w / 2;
    const cy = h / 2;

    // Cover background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(cx, cy).setScale(bgScale);
    this.shade.setPosition(cx, cy).setSize(w, h);

    // Responsive scale factor
    const uiScale = Math.min(1, Math.min(w / 960, h / 600));
    const isShort = h < 460;

    // Rail line near lower-middle
    const railY = isShort ? h * 0.78 : h * 0.76;
    const propScale = Math.min(0.46, Math.max(0.26, (Math.min(w, h * 1.65) / 1100) * 0.45));

    const depotX = Math.max(w * 0.14, 95);
    const reactorX = Math.min(w * 0.86, w - 95);

    this.depotSprite.setPosition(depotX, railY + 26 * propScale).setScale(propScale);
    this.reactorSprite.setPosition(reactorX, railY + 26 * propScale).setScale(propScale);

    // Draw glowing preview rail between depot and reactor
    this.railBeam.clear();
    this.railBeam.fillStyle(0x1e293b, 0.95);
    this.railBeam.fillRect(depotX + 30, railY - 6, reactorX - depotX - 60, 14);
    this.railBeam.fillStyle(0x22d3ee, 0.85);
    this.railBeam.fillRect(depotX + 30, railY - 4, reactorX - depotX - 60, 4);

    // Robot sits on rail
    const robotScale = propScale * 0.52;
    this.robotSprite.setScale(robotScale);
    this.robotSprite.y = railY - 4;

    // Title lockup
    this.titleGroup.setPosition(cx, isShort ? h * 0.3 : h * 0.28).setScale(Math.max(0.62, uiScale));

    // Play CTA
    const btnY = isShort ? h * 0.56 : h * 0.52;
    this.playBtn.setPosition(cx, btnY).setScale(Math.max(0.75, uiScale));
    this.hintText.setPosition(cx, btnY + 52 * Math.max(0.75, uiScale)).setScale(Math.max(0.8, uiScale));
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.robotProgress = (this.robotProgress + dt * 0.22) % 1;
    const w = this.scale.width;
    const startX = Math.max(w * 0.24, 150);
    const endX = Math.min(w * 0.76, w - 150);
    this.robotSprite.x = Phaser.Math.Linear(startX, endX, this.robotProgress);
  }
}
